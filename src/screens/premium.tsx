import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useLanguageStore } from '../hooks/useLanguageStore';
import { useHealthStore } from '../hooks/useHealthStore';
import config from '../config/config';

interface PremiumFeature {
  icon: string;
  title: string;
  description: string;
  included: boolean;
}

const PremiumScreen: React.FC = () => {
  const navigation = useNavigation();
  const { translate } = useLanguageStore();
  const { upgradeToPremium, isPremium, usageCount } = useHealthStore();

  const features: PremiumFeature[] = [
    {
      icon: 'infinite',
      title: 'Unlimited Report Analysis',
      description: 'Analyze as many medical reports as you need',
      included: true,
    },
    {
      icon: 'sparkles',
      title: 'Advanced AI Analysis',
      description: 'Get detailed interpretations and insights',
      included: true,
    },
    {
      icon: 'medical',
      title: 'Personalized Health Advice',
      description: 'Unlimited AI-generated health recommendations',
      included: true,
    },
    {
      icon: 'document-text',
      title: 'Export Reports to PDF',
      description: 'Save and share your analysis results',
      included: true,
    },
    {
      icon: 'cloud-upload',
      title: 'Cloud Storage',
      description: 'Unlimited storage for your health data',
      included: true,
    },
    {
      icon: 'trending-up',
      title: 'Health Trends & Analytics',
      description: 'Track your health metrics over time',
      included: true,
    },
    {
      icon: 'shield-checkmark',
      title: 'Priority Support',
      description: '24/7 customer support and assistance',
      included: true,
    },
    {
      icon: 'notifications',
      title: 'Smart Reminders',
      description: 'Get notified about important health checkups',
      included: true,
    },
  ];

  const freeFeatures: PremiumFeature[] = [
    {
      icon: 'camera',
      title: 'Basic Report Scanning',
      description: `${config.app.freemium.freeUsageLimit} free scans per account`,
      included: false,
    },
    {
      icon: 'eye',
      title: 'Basic Analysis',
      description: 'Simple interpretation of common lab values',
      included: false,
    },
    {
      icon: 'chatbubble',
      title: 'Limited Health Advice',
      description: `${config.app.freemium.freeUsageLimit} AI recommendations`,
      included: false,
    },
  ];

  const handleUpgrade = async () => {
    Alert.alert(
      'Upgrade to Premium',
      'This would normally redirect to payment. For demo purposes, we\'ll upgrade you for free!',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Upgrade', 
          onPress: async () => {
            await upgradeToPremium();
            Alert.alert(
              'Welcome to Premium!',
              'You now have access to all premium features.',
              [{ text: 'OK', onPress: () => navigation.goBack() }]
            );
          }
        },
      ]
    );
  };

  if (isPremium) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={config.theme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Premium Features</Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.premiumBanner}>
            <Ionicons name="diamond" size={40} color="gold" />
            <Text style={styles.premiumTitle}>Premium Active!</Text>
            <Text style={styles.premiumSubtitle}>
              You have access to all premium features
            </Text>
          </View>

          <View style={styles.featuresSection}>
            <Text style={styles.sectionTitle}>Your Premium Features</Text>
            {features.map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Ionicons 
                    name={feature.icon as any} 
                    size={24} 
                    color={config.theme.colors.success} 
                  />
                </View>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDescription}>{feature.description}</Text>
                </View>
                <Ionicons name="checkmark-circle" size={20} color={config.theme.colors.success} />
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={config.theme.colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Upgrade to Premium</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.currentUsage}>
          <Text style={styles.usageTitle}>Current Usage</Text>
          <Text style={styles.usageText}>
            {usageCount}/{config.app.freemium.freeUsageLimit} free uploads used
          </Text>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${(usageCount / config.app.freemium.freeUsageLimit) * 100}%` }
              ]} 
            />
          </View>
        </View>

        <View style={styles.pricingCard}>
          <View style={styles.pricingHeader}>
            <Ionicons name="diamond" size={30} color="gold" />
            <Text style={styles.pricingTitle}>LabVision Premium</Text>
            <Text style={styles.pricingPrice}>$9.99/month</Text>
            <Text style={styles.pricingSubtitle}>Everything you need for health analysis</Text>
          </View>

          <TouchableOpacity style={styles.upgradeButton} onPress={handleUpgrade}>
            <Text style={styles.upgradeButtonText}>Start Free Trial</Text>
            <Ionicons name="arrow-forward" size={20} color="white" />
          </TouchableOpacity>
        </View>

        <View style={styles.comparisonSection}>
          <Text style={styles.sectionTitle}>Free vs Premium</Text>
          
          <View style={styles.planComparison}>
            <View style={styles.planColumn}>
              <Text style={styles.planTitle}>Free</Text>
              {freeFeatures.map((feature, index) => (
                <View key={index} style={styles.comparisonItem}>
                  <Ionicons 
                    name="close-circle" 
                    size={16} 
                    color={config.theme.colors.error} 
                  />
                  <Text style={styles.comparisonText}>{feature.title}</Text>
                </View>
              ))}
            </View>

            <View style={styles.planColumn}>
              <Text style={[styles.planTitle, { color: config.theme.colors.primary }]}>
                Premium
              </Text>
              {features.slice(0, 3).map((feature, index) => (
                <View key={index} style={styles.comparisonItem}>
                  <Ionicons 
                    name="checkmark-circle" 
                    size={16} 
                    color={config.theme.colors.success} 
                  />
                  <Text style={styles.comparisonText}>{feature.title}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>Premium Features</Text>
          {features.map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <View style={styles.featureIcon}>
                <Ionicons 
                  name={feature.icon as any} 
                  size={24} 
                  color={config.theme.colors.primary} 
                />
              </View>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>{feature.description}</Text>
              </View>
              <Ionicons name="checkmark-circle" size={20} color={config.theme.colors.success} />
            </View>
          ))}
        </View>

        <View style={styles.guaranteeSection}>
          <Ionicons name="shield-checkmark" size={32} color={config.theme.colors.success} />
          <Text style={styles.guaranteeTitle}>30-Day Money-Back Guarantee</Text>
          <Text style={styles.guaranteeText}>
            Try premium risk-free. Cancel anytime within 30 days for a full refund.
          </Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: config.theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: config.theme.colors.backgroundLight,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  backButton: {
    padding: 8,
    marginRight: 10,
  },
  headerTitle: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
  },
  content: {
    flex: 1,
  },
  currentUsage: {
    margin: 20,
    padding: 20,
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  usageTitle: {
    fontSize: config.theme.font.size.md,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginBottom: 8,
  },
  usageText: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
    marginBottom: 12,
  },
  progressBar: {
    height: 6,
    backgroundColor: config.theme.colors.border,
    borderRadius: 3,
  },
  progressFill: {
    height: '100%',
    backgroundColor: config.theme.colors.primary,
    borderRadius: 3,
  },
  premiumBanner: {
    margin: 20,
    padding: 30,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderRadius: config.theme.radius.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'gold',
  },
  premiumTitle: {
    fontSize: config.theme.font.size.xl,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginTop: 10,
  },
  premiumSubtitle: {
    fontSize: config.theme.font.size.md,
    color: config.theme.colors.textLight,
    textAlign: 'center',
    marginTop: 5,
  },
  pricingCard: {
    margin: 20,
    padding: 25,
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    borderWidth: 2,
    borderColor: config.theme.colors.primary,
  },
  pricingHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  pricingTitle: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginTop: 10,
  },
  pricingPrice: {
    fontSize: config.theme.font.size.xxl,
    fontWeight: 'bold',
    color: config.theme.colors.primary,
    marginTop: 5,
  },
  pricingSubtitle: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
    textAlign: 'center',
    marginTop: 5,
  },
  upgradeButton: {
    backgroundColor: config.theme.colors.primary,
    borderRadius: config.theme.radius.lg,
    paddingVertical: 16,
    paddingHorizontal: 40,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: config.theme.colors.primary,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  upgradeButtonText: {
    color: 'white',
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    marginRight: 10,
  },
  comparisonSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginBottom: 20,
  },
  planComparison: {
    flexDirection: 'row',
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  planColumn: {
    flex: 1,
  },
  planTitle: {
    fontSize: config.theme.font.size.md,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginBottom: 15,
    textAlign: 'center',
  },
  comparisonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  comparisonText: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.text,
    marginLeft: 8,
    flex: 1,
  },
  featuresSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.md,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  featureIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: config.theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: config.theme.font.size.md,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
    lineHeight: 18,
  },
  guaranteeSection: {
    margin: 20,
    padding: 20,
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  guaranteeTitle: {
    fontSize: config.theme.font.size.md,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginTop: 10,
    marginBottom: 8,
  },
  guaranteeText: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default PremiumScreen;