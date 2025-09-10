import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  ScrollView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useLanguageStore } from '../../hooks/useLanguageStore';
import { useReportStore } from '../../hooks/useReportStore';
import { useHealthStore } from '../../hooks/useHealthStore';
import { getOpenAIInterpretation } from '../../services/openai';
import { useRef } from 'react';
import { TextInput } from 'react-native';
import config from '../../config/config';

const UploadScreen: React.FC = () => {
  const navigation = useNavigation();
  const { translate } = useLanguageStore();
  const { uploadReport, loading } = useReportStore();
  const { canUseFeature, incrementUsage, isPremium, usageCount } = useHealthStore();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const checkPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'We need access to your photo library to upload medical reports.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  const checkCameraPermissions = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'We need access to your camera to take photos of medical reports.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  const takePhoto = async () => {
    if (!canUseFeature() && !isPremium) {
      Alert.alert(
        'Usage Limit Reached',
        `You've used all ${config.app.freemium.freeUsageLimit} free uploads. Upgrade to premium for unlimited uploads.`,
        [
          { text: 'Maybe Later', style: 'cancel' },
          { text: 'Upgrade', onPress: () => navigation.navigate('Premium' as never) },
        ]
      );
      return;
    }

    const hasPermission = await checkCameraPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: [ImagePicker.MediaType.image],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const pickImage = async () => {
    if (!canUseFeature() && !isPremium) {
      Alert.alert(
        'Usage Limit Reached',
        `You've used all ${config.app.freemium.freeUsageLimit} free uploads. Upgrade to premium for unlimited uploads.`,
        [
          { text: 'Maybe Later', style: 'cancel' },
          { text: 'Upgrade', onPress: () => navigation.navigate('Premium' as never) },
        ]
      );
      return;
    }

    const hasPermission = await checkPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: [ImagePicker.MediaType.image],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const processReport = async () => {
    if (!selectedImage) return;

    try {
      setProcessing(true);
      
      // Try OCR via Google Vision, then fallback to manual entry
      let ocrText = '';
      try {
        const { extractTextFromImage } = await import('../../services/ocr');
        ocrText = await extractTextFromImage(selectedImage);
      } catch (e) {
        console.warn('OCR module error, will fallback to manual input:', e);
      }

      if (!ocrText || ocrText.trim().length === 0) {
        Alert.prompt(
          'Enter Report Text',
          'OCR did not return text. Please paste or type the report text for AI analysis.',
          [
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => { setProcessing(false); return; }
            },
            {
              text: 'OK',
              onPress: async (inputText) => {
                ocrText = (inputText || '').trim();
                // Get AI interpretation
                const analysis = await getOpenAIInterpretation(ocrText);
                // Create report
                await uploadReport(selectedImage, ocrText, analysis);
                if (!isPremium) await incrementUsage();
                Alert.alert(
                  'Success!',
                  'Your medical report has been processed and analyzed.',
                  [
                    { text: 'View Results', onPress: () => navigation.navigate('Results' as never) },
                    { text: 'OK' }
                  ]
                );
                setSelectedImage(null);
                setProcessing(false);
              }
            }
          ],
          'plain-text'
        );
        return;
      }

      // If OCR returned text, continue automatically:
      const analysis = await getOpenAIInterpretation(ocrText);
      await uploadReport(selectedImage, ocrText, analysis);
      if (!isPremium) await incrementUsage();
      Alert.alert(
        'Success!',
        'Your medical report has been processed and analyzed.',
        [
          { text: 'View Results', onPress: () => navigation.navigate('Results' as never) },
          { text: 'OK' }
        ]
      );
      setSelectedImage(null);


    } catch (error) {
      console.error('Error processing report:', error);
      Alert.alert(
        'Processing Failed',
        'Failed to process your medical report. Please try again.'
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>{translate('upload_report')}</Text>
        <Text style={styles.subtitle}>
          Take a photo or select from your gallery to analyze your medical report
        </Text>
      </View>

      {/* Usage Information */}
      {!isPremium && (
        <View style={styles.usageCard}>
          <View style={styles.usageHeader}>
            <Ionicons name="information-circle" size={20} color={config.theme.colors.primary} />
            <Text style={styles.usageTitle}>Free Plan</Text>
          </View>
          <Text style={styles.usageText}>
            {usageCount}/{config.app.freemium.freeUsageLimit} free uploads used
          </Text>
          <TouchableOpacity 
            style={styles.upgradeButton}
            onPress={() => navigation.navigate('Premium' as never)}
          >
            <Text style={styles.upgradeText}>Upgrade to Premium</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Upload Options */}
      <View style={styles.uploadSection}>
        <TouchableOpacity style={styles.uploadButton} onPress={takePhoto}>
          <View style={styles.uploadIconContainer}>
            <Ionicons name="camera" size={32} color={config.theme.colors.primary} />
          </View>
          <Text style={styles.uploadButtonTitle}>{translate('take_photo')}</Text>
          <Text style={styles.uploadButtonSubtitle}>
            Use your camera to capture the medical report
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.uploadButton} onPress={pickImage}>
          <View style={styles.uploadIconContainer}>
            <Ionicons name="images" size={32} color={config.theme.colors.secondary} />
          </View>
          <Text style={styles.uploadButtonTitle}>{translate('choose_from_gallery')}</Text>
          <Text style={styles.uploadButtonSubtitle}>
            Select an existing photo from your gallery
          </Text>
        </TouchableOpacity>
      </View>

      {/* Image Preview */}
      {selectedImage && (
        <View style={styles.previewSection}>
          <Text style={styles.previewTitle}>Selected Image</Text>
          <Image source={{ uri: selectedImage }} style={styles.previewImage} />
          
          <View style={styles.previewActions}>
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => setSelectedImage(null)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.processButton, processing && styles.processButtonDisabled]}
              onPress={processReport}
              disabled={processing}
            >
              {processing ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.processButtonText}>Process Report</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Processing Indicator */}
      {(processing || loading) && (
        <View style={styles.processingContainer}>
          <ActivityIndicator size="large" color={config.theme.colors.primary} />
          <Text style={styles.processingText}>{translate('processing')}</Text>
          <Text style={styles.processingSubtext}>
            Analyzing your medical report with AI...
          </Text>
        </View>
      )}

      {/* Tips Section */}
      <View style={styles.tipsSection}>
        <Text style={styles.tipsTitle}>Tips for Better Results</Text>
        <View style={styles.tipItem}>
          <Ionicons name="checkmark-circle" size={16} color={config.theme.colors.success} />
          <Text style={styles.tipText}>Ensure good lighting when taking photos</Text>
        </View>
        <View style={styles.tipItem}>
          <Ionicons name="checkmark-circle" size={16} color={config.theme.colors.success} />
          <Text style={styles.tipText}>Keep the report flat and fully visible</Text>
        </View>
        <View style={styles.tipItem}>
          <Ionicons name="checkmark-circle" size={16} color={config.theme.colors.success} />
          <Text style={styles.tipText}>Avoid shadows and reflections</Text>
        </View>
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: config.theme.colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  title: {
    fontSize: config.theme.font.size.xxl,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: config.theme.font.size.md,
    color: config.theme.colors.textLight,
    lineHeight: 22,
  },
  usageCard: {
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderColor: config.theme.colors.primary,
    borderWidth: 1,
  },
  usageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  usageTitle: {
    fontSize: config.theme.font.size.md,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginLeft: 8,
  },
  usageText: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
    marginBottom: 12,
  },
  upgradeButton: {
    backgroundColor: config.theme.colors.primary,
    borderRadius: config.theme.radius.md,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: 'flex-start',
  },
  upgradeText: {
    color: 'white',
    fontSize: config.theme.font.size.sm,
    fontWeight: '600',
  },
  uploadSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  uploadButton: {
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  uploadIconContainer: {
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  uploadButtonTitle: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginBottom: 6,
  },
  uploadButtonSubtitle: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
    lineHeight: 20,
  },
  previewSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  previewTitle: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginBottom: 15,
  },
  previewImage: {
    width: '100%',
    height: 300,
    borderRadius: config.theme.radius.lg,
    marginBottom: 20,
  },
  previewActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: config.theme.colors.border,
    borderRadius: config.theme.radius.md,
    paddingVertical: 15,
    marginRight: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: config.theme.colors.text,
    fontSize: config.theme.font.size.md,
    fontWeight: '600',
  },
  processButton: {
    flex: 2,
    backgroundColor: config.theme.colors.primary,
    borderRadius: config.theme.radius.md,
    paddingVertical: 15,
    marginLeft: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  processButtonDisabled: {
    backgroundColor: config.theme.colors.textLight,
  },
  processButtonText: {
    color: 'white',
    fontSize: config.theme.font.size.md,
    fontWeight: 'bold',
  },
  processingContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  processingText: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginTop: 15,
    marginBottom: 5,
  },
  processingSubtext: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
  },
  tipsSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  tipsTitle: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginBottom: 15,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  tipText: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.text,
    marginLeft: 10,
    flex: 1,
  },
});

export default UploadScreen;
