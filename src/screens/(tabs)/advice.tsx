import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useLanguageStore } from '../../hooks/useLanguageStore';
import { useReportStore } from '../../hooks/useReportStore';
import { useHealthStore } from '../../hooks/useHealthStore';
import { getHealthAdvice } from '../../services/openai';
import config from '../../config/config';

interface HealthAdviceItem {
  id: string;
  category: 'diet' | 'exercise' | 'lifestyle' | 'medical';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  icon: string;
}

const AdviceScreen: React.FC = () => {
  const navigation = useNavigation();
  const { translate } = useLanguageStore();
  const { reports, getRecentReports } = useReportStore();
  const { 
    healthData, 
    canUseFeature, 
    incrementUsage, 
    isPremium, 
    usageCount 
  } = useHealthStore();
  
  const [adviceItems, setAdviceItems] = useState<HealthAdviceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [personalizedAdvice, setPersonalizedAdvice] = useState<string>('');

  useEffect(() => {
    loadDefaultAdvice();
  }, []);

  const loadDefaultAdvice = () => {
    const defaultAdvice: HealthAdviceItem[] = [
      {
        id: '1',
        category: 'diet',
        title: 'Balanced Nutrition',
        description: 'Maintain a balanced diet with plenty of fruits, vegetables, and whole grains.',
        priority: 'high',
        icon: 'nutrition'
      },
      {
        id: '2',
        category: 'exercise',
        title: 'Regular Physical Activity',
        description: 'Aim for at least 30 minutes of moderate exercise most days of the week.',
        priority: 'high',
        icon: 'fitness'
      },
      {
        id: '3',
        category: 'lifestyle',
        title: 'Quality Sleep',
        description: 'Get 7-9 hours of quality sleep each night for optimal health.',
        priority: 'medium',
        icon: 'moon'
      },
      {
        id: '4',
        category: 'medical',
        title: 'Regular Check-ups',
        description: 'Schedule regular medical check-ups and screenings as recommended.',
        priority: 'medium',
        icon: 'medical'
      },
    ];
    
    setAdviceItems(defaultAdvice);
  };

  const generatePersonalizedAdvice = async () => {
    if (!canUseFeature() && !isPremium) {
      Alert.alert(
        'Usage Limit Reached',
        `You've used all ${config.app.freemium.freeUsageLimit} free advice generations. Upgrade to premium for unlimited access.`,
        [
          { text: 'Maybe Later', style: 'cancel' },
          { text: 'Upgrade', onPress: () => navigation.navigate('Premium' as never) },
        ]
      );
      return;
    }

    const recentReports = getRecentReports(1);
    if (recentReports.length === 0) {
      Alert.alert(
        'No Reports Found',
        'Upload a medical report first to get personalized health advice.',
        [{ text: 'Upload Report', onPress: () => navigation.navigate('Upload' as never) }]
      );
      return;
    }

    try {
      setLoading(true);
      const latestReport = recentReports[0];
      const advice = await getHealthAdvice(latestReport.analysis, healthData);
      
      setPersonalizedAdvice(advice);
      
      if (!isPremium) {
        await incrementUsage();
      }
    } catch (error) {
      console.error('Error generating advice:', error);
      Alert.alert('Error', 'Failed to generate personalized advice. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (category: string) => {
    const icons = {
      diet: 'restaurant',
      exercise: 'fitness',
      lifestyle: 'leaf',
      medical: 'medical'
    };
    return icons[category as keyof typeof icons] || 'help-circle';
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      diet: config.theme.colors.success,
      exercise: config.theme.colors.primary,
      lifestyle: config.theme.colors.warning,
      medical: config.theme.colors.error
    };
    return colors[category as keyof typeof colors] || config.theme.colors.text;
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      high: config.theme.colors.error,
      medium: config.theme.colors.warning,
      low: config.theme.colors.success
    };
    return colors[priority as keyof typeof colors] || config.theme.colors.text;
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>{translate('health_advice')}</Text>
        <Text style={styles.subtitle}>
          {translate('personalized_recommendations')}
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
            {usageCount}/{config.app.freemium.freeUsageLimit} free advice generations used
          </Text>
          <TouchableOpacity 
            style={styles.upgradeButton}
            onPress={() => navigation.navigate('Premium' as never)}
          >
            <Text style={styles.upgradeText}>Upgrade to Premium</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Generate Personalized Advice */}
      <View style={styles.personalizedSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>AI-Powered Personalized Advice</Text>
          <TouchableOpacity 
            style={styles.generateButton}
            onPress={generatePersonalizedAdvice}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <>
                <Ionicons name="sparkles" size={16} color="white" />
                <Text style={styles.generateButtonText}>Generate</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
        
        {personalizedAdvice ? (
          <View style={styles.personalizedCard}>
            <Text style={styles.personalizedAdviceText}>{personalizedAdvice}</Text>
          </View>
        ) : (
          <View style={styles.placeholderCard}>
            <Ionicons name="bulb-outline" size={32} color={config.theme.colors.textLight} />
            <Text style={styles.placeholderText}>
              Generate personalized advice based on your lab results
            </Text>
          </View>
        )}
      </View>

      {/* Advice Items */}
      <View style={styles.adviceSection}>
        <Text style={styles.sectionTitle}>General Health Tips</Text>
        {adviceItems.map((item) => (
          <View key={item.id} style={styles.adviceCard}>
            <View style={styles.adviceHeader}>
              <View style={styles.adviceIconContainer}>
                <Ionicons 
                  name={getCategoryIcon(item.category) as any} 
                  size={24} 
                  color={getCategoryColor(item.category)} 
                />
              </View>
              <View style={styles.adviceContent}>
                <Text style={styles.adviceTitle}>{item.title}</Text>
                <Text style={styles.adviceDescription}>{item.description}</Text>
              </View>
              <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(item.priority) }]}>
                <Text style={styles.priorityText}>{item.priority.toUpperCase()}</Text>
              </View>
            </View>
          </View>
        ))}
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
  personalizedSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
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
    flex: 1,
  },
  generateButton: {
    backgroundColor: config.theme.colors.primary,
    borderRadius: config.theme.radius.md,
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  generateButtonText: {
    color: 'white',
    fontSize: config.theme.font.size.sm,
    fontWeight: '600',
    marginLeft: 4,
  },
  personalizedCard: {
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  personalizedAdviceText: {
    fontSize: config.theme.font.size.md,
    color: config.theme.colors.text,
    lineHeight: 22,
  },
  placeholderCard: {
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: config.theme.colors.border,
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  placeholderText: {
    fontSize: config.theme.font.size.md,
    color: config.theme.colors.textLight,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
  },
  adviceSection: {
    paddingHorizontal: 20,
  },
  adviceCard: {
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  adviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  adviceIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: config.theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  adviceContent: {
    flex: 1,
  },
  adviceTitle: {
    fontSize: config.theme.font.size.md,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginBottom: 4,
  },
  adviceDescription: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
    lineHeight: 20,
  },
  priorityBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: config.theme.radius.sm,
  },
  priorityText: {
    fontSize: config.theme.font.size.xs,
    fontWeight: 'bold',
    color: 'white',
  },
});

export default AdviceScreen;