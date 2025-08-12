import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useLanguageStore } from '../../hooks/useLanguageStore';
import config from '../../config/config';

const { width } = Dimensions.get('window');

const AuthIndexScreen: React.FC = () => {
  const navigation = useNavigation();
  const { translate } = useLanguageStore();

  const handleLogin = () => {
    navigation.navigate('Login' as never);
  };

  const handleRegister = () => {
    navigation.navigate('Register' as never);
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Image
            source={require('../../../assets/icon.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>LabVision</Text>
          <Text style={styles.subtitle}>
            Your AI-powered medical report analyzer
          </Text>
        </View>

        <View style={styles.featuresContainer}>
          <View style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name="camera" size={24} color={config.theme.colors.primary} />
            </View>
            <Text style={styles.featureText}>Scan medical reports with your camera</Text>
          </View>
          
          <View style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name="analytics" size={24} color={config.theme.colors.success} />
            </View>
            <Text style={styles.featureText}>AI-powered analysis and interpretation</Text>
          </View>
          
          <View style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name="medical" size={24} color={config.theme.colors.warning} />
            </View>
            <Text style={styles.featureText}>Personalized health recommendations</Text>
          </View>
          
          <View style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name="shield-checkmark" size={24} color={config.theme.colors.error} />
            </View>
            <Text style={styles.featureText}>Secure and private health data</Text>
          </View>
        </View>
      </View>

      <View style={styles.buttonsContainer}>
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>{translate('signin')}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.registerButton} onPress={handleRegister}>
          <Text style={styles.registerButtonText}>{translate('signup')}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.googleButton}>
          <Ionicons name="logo-google" size={20} color={config.theme.colors.text} />
          <Text style={styles.googleButtonText}>Continue with Google</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          By continuing, you agree to our{' '}
          <Text style={styles.footerLink}>Terms</Text>
          {' '}and{' '}
          <Text style={styles.footerLink}>Privacy Policy</Text>
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: config.theme.colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 50,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 20,
  },
  title: {
    fontSize: config.theme.font.size.xxl + 8,
    fontWeight: 'bold',
    color: config.theme.colors.primary,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: config.theme.font.size.lg,
    color: config.theme.colors.textLight,
    textAlign: 'center',
    lineHeight: 24,
  },
  featuresContainer: {
    gap: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: config.theme.colors.backgroundLight,
    padding: 20,
    borderRadius: config.theme.radius.lg,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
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
  featureText: {
    flex: 1,
    fontSize: config.theme.font.size.md,
    color: config.theme.colors.text,
    fontWeight: '500',
  },
  buttonsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 15,
  },
  loginButton: {
    backgroundColor: config.theme.colors.primary,
    borderRadius: config.theme.radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: config.theme.colors.primary,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  loginButtonText: {
    color: 'white',
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
  },
  registerButton: {
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: config.theme.colors.primary,
  },
  registerButtonText: {
    color: config.theme.colors.primary,
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: config.theme.colors.border,
  },
  googleButtonText: {
    marginLeft: 12,
    fontSize: config.theme.font.size.md,
    fontWeight: '600',
    color: config.theme.colors.text,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    alignItems: 'center',
  },
  footerText: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
    textAlign: 'center',
    lineHeight: 20,
  },
  footerLink: {
    color: config.theme.colors.primary,
    fontWeight: '600',
  },
});

export default AuthIndexScreen;