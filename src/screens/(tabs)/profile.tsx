import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../hooks/AuthContext';
import { useLanguageStore } from '../../hooks/useLanguageStore';
import { useReportStore } from '../../hooks/useReportStore';
import { useHealthStore } from '../../hooks/useHealthStore';
import config from '../../config/config';

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user, logout, updateUser } = useAuth();
  const { language, changeLanguage, translate } = useLanguageStore();
  const { getRecentReports } = useReportStore();
  const { 
    healthData, 
    updateHealthData, 
    isPremium, 
    usageCount, 
    calculateBMI, 
    getBMICategory 
  } = useHealthStore();

  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showHealthDataModal, setShowHealthDataModal] = useState(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editEmail, setEditEmail] = useState(user?.email || '');
  const [editPhoto, setEditPhoto] = useState(user?.photoUrl || '');
  const [tempHealthData, setTempHealthData] = useState(healthData);

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
    { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  ];

  useEffect(() => {
    setTempHealthData(healthData);
  }, [healthData]);

  const handleLogout = () => {
    Alert.alert(
      translate('logout'),
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  const handleLanguageChange = (langCode: string) => {
    changeLanguage(langCode as any);
    setShowLanguageModal(false);
  };

  const handleSaveHealthData = async () => {
    try {
      await updateHealthData(tempHealthData);
      setShowHealthDataModal(false);
      Alert.alert('Success', 'Health data updated successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to update health data. Please try again.');
    }
  };

  const recentReports = getRecentReports(3);
  const bmi = calculateBMI();
  const bmiCategory = getBMICategory();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.profileInfo}>
          <Image
            source={{ uri: user?.photoUrl || 'https://via.placeholder.com/80' }}
            style={styles.profileImage}
          />
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.name || 'User'}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
            {isPremium && (
              <View style={styles.premiumBadge}>
                <Ionicons name="diamond" size={14} color="gold" />
                <Text style={styles.premiumText}>{translate('premium')}</Text>
              </View>
            )}
          </View>
        </View>
        <TouchableOpacity style={styles.editButton} onPress={() => {
          setEditName(user?.name || '');
          setEditEmail(user?.email || '');
          setEditPhoto(user?.photoUrl || '');
          setShowEditProfileModal(true);
        }}>
          <Ionicons name="pencil" size={20} color={config.theme.colors.primary} />
        </TouchableOpacity>
      {/* Edit Profile Modal */}
      <Modal visible={showEditProfileModal} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 24, width: '85%' }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 16 }}>Edit Profile</Text>
            <TextInput
              style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8, marginBottom: 12 }}
              placeholder="Name"
              value={editName}
              onChangeText={setEditName}
            />
            <TextInput
              style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8, marginBottom: 12 }}
              placeholder="Email"
              value={editEmail}
              onChangeText={setEditEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <TextInput
              style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8, marginBottom: 12 }}
              placeholder="Photo URL"
              value={editPhoto}
              onChangeText={setEditPhoto}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
              <TouchableOpacity onPress={() => setShowEditProfileModal(false)} style={{ marginRight: 16 }}>
                <Text style={{ color: '#888', fontSize: 16 }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={async () => {
                  await updateUser({ name: editName, email: editEmail, photoUrl: editPhoto });
                  setShowEditProfileModal(false);
                  Alert.alert('Profile updated!');
                }}>
                <Text style={{ color: config.theme.colors.primary, fontWeight: 'bold', fontSize: 16 }}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      </View>

      {/* Health Summary */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{translate('health_data')}</Text>
          <TouchableOpacity 
            style={styles.editHealthButton}
            onPress={() => setShowHealthDataModal(true)}
          >
            <Ionicons name="create" size={16} color={config.theme.colors.primary} />
            <Text style={styles.editHealthText}>Edit</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.healthGrid}>
          <View style={styles.healthCard}>
            <Ionicons name="scale" size={24} color={config.theme.colors.primary} />
            <Text style={styles.healthLabel}>{translate('weight')}</Text>
            <Text style={styles.healthValue}>
              {healthData.weight ? `${healthData.weight} kg` : '--'}
            </Text>
          </View>
          
          <View style={styles.healthCard}>
            <Ionicons name="resize" size={24} color={config.theme.colors.success} />
            <Text style={styles.healthLabel}>{translate('height')}</Text>
            <Text style={styles.healthValue}>
              {healthData.height ? `${healthData.height} cm` : '--'}
            </Text>
          </View>
          
          <View style={styles.healthCard}>
            <Ionicons name="time" size={24} color={config.theme.colors.warning} />
            <Text style={styles.healthLabel}>{translate('age')}</Text>
            <Text style={styles.healthValue}>
              {healthData.age ? `${healthData.age} years` : '--'}
            </Text>
          </View>
          
          {bmi && (
            <View style={styles.healthCard}>
              <Ionicons name="fitness" size={24} color={config.theme.colors.error} />
              <Text style={styles.healthLabel}>BMI</Text>
              <Text style={styles.healthValue}>{bmi.toFixed(1)}</Text>
              <Text style={styles.bmiCategory}>{bmiCategory}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Recent Reports */}
      {recentReports.length > 0 && (
        <TouchableOpacity style={styles.section} activeOpacity={0.85} onPress={() => navigation.navigate('ReportsGrid' as never)}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Reports</Text>
            <TouchableOpacity onPress={() => navigation.navigate('ReportsGrid' as never)}>
              <Text style={styles.seeAllText}>{translate('see_all')}</Text>
            </TouchableOpacity>
          </View>
          {recentReports.map((report) => (
            <View key={report.id} style={styles.reportItem}>
              <View style={styles.reportIcon}>
                <Ionicons name="document-text" size={20} color={config.theme.colors.primary} />
              </View>
              <View style={styles.reportInfo}>
                <Text style={styles.reportTitle}>Lab Report</Text>
                <Text style={styles.reportDate}>
                  {new Date(report.date).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.reportStatus}>
                <Ionicons name="checkmark-circle" size={20} color={config.theme.colors.success} />
              </View>
            </View>
          ))}
        </TouchableOpacity>
      )}

      {/* Usage Stats */}
      {!isPremium && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Usage Statistics</Text>
          <View style={styles.usageCard}>
            <View style={styles.usageRow}>
              <Text style={styles.usageLabel}>Free uploads used</Text>
              <Text style={styles.usageValue}>
                {usageCount}/{config.app.freemium.freeUsageLimit}
              </Text>
            </View>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${(usageCount / config.app.freemium.freeUsageLimit) * 100}%` }
                ]} 
              />
            </View>
            <TouchableOpacity 
              style={styles.upgradeButton}
              onPress={() => navigation.navigate('Premium' as never)}
            >
              <Ionicons name="diamond" size={16} color="white" />
              <Text style={styles.upgradeButtonText}>Upgrade to Premium</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{translate('Settings')}</Text>
        
        <TouchableOpacity 
          style={styles.settingItem}
          onPress={() => setShowLanguageModal(true)}
        >
          <View style={styles.settingLeft}>
            <Ionicons name="language" size={20} color={config.theme.colors.text} />
            <Text style={styles.settingText}>{translate('language')}</Text>
          </View>
          <View style={styles.settingRight}>
            <Text style={styles.settingValue}>
              {languages.find(lang => lang.code === language)?.name}
            </Text>
            <Ionicons name="chevron-forward" size={16} color={config.theme.colors.textLight} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.settingItem}
          onPress={() => navigation.navigate('Settings' as never)}
        >
          <View style={styles.settingLeft}>
            <Ionicons name="settings" size={20} color={config.theme.colors.text} />
            <Text style={styles.settingText}>App Settings</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={config.theme.colors.textLight} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem} onPress={handleLogout}>
          <View style={styles.settingLeft}>
            <Ionicons name="log-out" size={20} color={config.theme.colors.error} />
            <Text style={[styles.settingText, { color: config.theme.colors.error }]}>
              {translate('logout')}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Language Selection Modal */}
      <Modal
        visible={showLanguageModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Language</Text>
              <TouchableOpacity onPress={() => setShowLanguageModal(false)}>
                <Ionicons name="close" size={24} color={config.theme.colors.text} />
              </TouchableOpacity>
            </View>
            
            {languages.map((lang) => (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.languageItem,
                  language === lang.code && styles.languageItemSelected
                ]}
                onPress={() => handleLanguageChange(lang.code)}
              >
                <Text style={styles.languageFlag}>{lang.flag}</Text>
                <Text style={styles.languageName}>{lang.name}</Text>
                {language === lang.code && (
                  <Ionicons name="checkmark" size={20} color={config.theme.colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* Health Data Modal */}
      <Modal
        visible={showHealthDataModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowHealthDataModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Health Data</Text>
              <TouchableOpacity onPress={() => setShowHealthDataModal(false)}>
                <Ionicons name="close" size={24} color={config.theme.colors.text} />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalForm}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{translate('weight')} (kg)</Text>
                <TextInput
                  style={styles.textInput}
                  value={tempHealthData.weight?.toString() || ''}
                  onChangeText={(text) => 
                    setTempHealthData(prev => ({ ...prev, weight: parseFloat(text) || undefined }))
                  }
                  placeholder="Enter weight"
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{translate('height')} (cm)</Text>
                <TextInput
                  style={styles.textInput}
                  value={tempHealthData.height?.toString() || ''}
                  onChangeText={(text) => 
                    setTempHealthData(prev => ({ ...prev, height: parseFloat(text) || undefined }))
                  }
                  placeholder="Enter height"
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{translate('age')}</Text>
                <TextInput
                  style={styles.textInput}
                  value={tempHealthData.age?.toString() || ''}
                  onChangeText={(text) => 
                    setTempHealthData(prev => ({ ...prev, age: parseInt(text) || undefined }))
                  }
                  placeholder="Enter age"
                  keyboardType="numeric"
                />
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setShowHealthDataModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={handleSaveHealthData}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: config.theme.colors.backgroundLight,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 15,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
  },
  userEmail: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
    marginTop: 2,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  premiumText: {
    fontSize: config.theme.font.size.xs,
    color: 'gold',
    fontWeight: 'bold',
    marginLeft: 4,
  },
  editButton: {
    padding: 8,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
  },
  editHealthButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editHealthText: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.primary,
    fontWeight: '600',
    marginLeft: 4,
  },
  seeAllText: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.primary,
    fontWeight: '600',
  },
  healthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  healthCard: {
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    padding: 15,
    width: '48%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  healthLabel: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
    marginTop: 8,
    marginBottom: 4,
  },
  healthValue: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
  },
  bmiCategory: {
    fontSize: config.theme.font.size.xs,
    color: config.theme.colors.textLight,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  reportItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.md,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  reportIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: config.theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  reportInfo: {
    flex: 1,
  },
  reportTitle: {
    fontSize: config.theme.font.size.md,
    fontWeight: '600',
    color: config.theme.colors.text,
  },
  reportDate: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
    marginTop: 2,
  },
  reportStatus: {
    marginLeft: 10,
  },
  usageCard: {
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  usageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  usageLabel: {
    fontSize: config.theme.font.size.md,
    color: config.theme.colors.text,
  },
  usageValue: {
    fontSize: config.theme.font.size.md,
    fontWeight: 'bold',
    color: config.theme.colors.primary,
  },
  progressBar: {
    height: 6,
    backgroundColor: config.theme.colors.border,
    borderRadius: 3,
    marginBottom: 15,
  },
  progressFill: {
    height: '100%',
    backgroundColor: config.theme.colors.primary,
    borderRadius: 3,
  },
  upgradeButton: {
    backgroundColor: config.theme.colors.primary,
    borderRadius: config.theme.radius.md,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  upgradeButtonText: {
    color: 'white',
    fontSize: config.theme.font.size.md,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.md,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    fontSize: config.theme.font.size.md,
    color: config.theme.colors.text,
    marginLeft: 15,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
    marginRight: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: config.theme.colors.backgroundLight,
    borderTopLeftRadius: config.theme.radius.lg,
    borderTopRightRadius: config.theme.radius.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: config.theme.colors.border,
  },
  modalTitle: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: config.theme.colors.border,
  },
  languageItemSelected: {
    backgroundColor: config.theme.colors.background,
  },
  languageFlag: {
    fontSize: 24,
    marginRight: 15,
  },
  languageName: {
    fontSize: config.theme.font.size.md,
    color: config.theme.colors.text,
    flex: 1,
  },
  modalForm: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: config.theme.font.size.md,
    fontWeight: '600',
    color: config.theme.colors.text,
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: config.theme.colors.border,
    borderRadius: config.theme.radius.md,
    padding: 12,
    fontSize: config.theme.font.size.md,
    color: config.theme.colors.text,
    backgroundColor: config.theme.colors.background,
  },
  modalActions: {
    flexDirection: 'row',
    padding: 20,
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: config.theme.colors.border,
    borderRadius: config.theme.radius.md,
    paddingVertical: 15,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: config.theme.font.size.md,
    fontWeight: '600',
    color: config.theme.colors.text,
  },
  saveButton: {
    flex: 1,
    backgroundColor: config.theme.colors.primary,
    borderRadius: config.theme.radius.md,
    paddingVertical: 15,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: config.theme.font.size.md,
    fontWeight: 'bold',
    color: 'white',
  },
});

export default ProfileScreen;