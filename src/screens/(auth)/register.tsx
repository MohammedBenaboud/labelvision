import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../hooks/useAuthStore';
import { useLanguageStore } from '../../hooks/useLanguageStore';
import config from '../../config/config';

const RegisterScreen: React.FC = () => {
  const navigation = useNavigation();
  const { register, loading } = useAuthStore();
  const { translate } = useLanguageStore();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }

    try {
      await register(name.trim(), email.trim(), password);
    } catch (error) {
      Alert.alert('Registration Failed', 'Failed to create account. Please try again.');
    }
  };

  const handleLogin = () => {
    navigation.navigate('Login' as never);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image
          source={require('../../../assets/icon.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>
          Join LabVision to analyze your medical reports
        </Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputContainer}>
          <Ionicons name="person-outline" size={20} color={config.theme.colors.textLight} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder={translate('name')}
            placeholderTextColor={config.theme.colors.textLight}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            autoComplete="name"
          />
        </View>

        <View style={styles.inputContainer}>
          <Ionicons name="mail-outline" size={20} color={config.theme.colors.textLight} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder={translate('email')}
            placeholderTextColor={config.theme.colors.textLight}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
        </View>

        <View style={styles.inputContainer}>
          <Ionicons name="lock-closed-outline" size={20} color={config.theme.colors.textLight} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder={translate('password')}
            placeholderTextColor={config.theme.colors.textLight}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoComplete="password"
          />
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeIcon}
          >
            <Ionicons 
              name={showPassword ? 'eye-outline' : 'eye-off-outline'} 
              size={20} 
              color={config.theme.colors.textLight} 
            />
          </TouchableOpacity>
        </View>

        <View style={styles.inputContainer}>
          <Ionicons name="lock-closed-outline" size={20} color={config.theme.colors.textLight} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Confirm Password"
            placeholderTextColor={config.theme.colors.textLight}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showPassword}
            autoComplete="password"
          />
        </View>

        <TouchableOpacity 
          style={[styles.registerButton, loading && styles.registerButtonDisabled]}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.registerButtonText}>{translate('signup')}</Text>
          )}
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity style={styles.googleButton}>
          <Ionicons name="logo-google" size={20} color={config.theme.colors.text} />
          <Text style={styles.googleButtonText}>Sign up with Google</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={handleLogin}>
            <Text style={styles.loginLink}>{translate('signin')}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.termsSection}>
        <Text style={styles.termsText}>
          By creating an account, you agree to our{' '}
          <Text style={styles.termsLink}>Terms of Service</Text>
          {' '}and{' '}
          <Text style={styles.termsLink}>Privacy Policy</Text>
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: config.theme.colors.background,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: 40,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 20,
  },
  title: {
    fontSize: config.theme.font.size.xxl + 4,
    fontWeight: 'bold',
    color: config.theme.colors.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: config.theme.font.size.md,
    color: config.theme.colors.textLight,
    textAlign: 'center',
  },
  form: {
    flex: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    marginBottom: 16,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: config.theme.font.size.md,
    color: config.theme.colors.text,
  },
  eyeIcon: {
    padding: 4,
  },
  registerButton: {
    backgroundColor: config.theme.colors.primary,
    borderRadius: config.theme.radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: config.theme.colors.primary,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  registerButtonDisabled: {
    backgroundColor: config.theme.colors.textLight,
  },
  registerButtonText: {
    color: 'white',
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: config.theme.colors.border,
  },
  dividerText: {
    marginHorizontal: 16,
    color: config.theme.colors.textLight,
    fontSize: config.theme.font.size.sm,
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
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 32,
  },
  footerText: {
    fontSize: config.theme.font.size.md,
    color: config.theme.colors.textLight,
  },
  loginLink: {
    fontSize: config.theme.font.size.md,
    color: config.theme.colors.primary,
    fontWeight: 'bold',
  },
  termsSection: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  termsText: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
    textAlign: 'center',
    lineHeight: 20,
  },
  termsLink: {
    color: config.theme.colors.primary,
    fontWeight: '600',
  },
});

export default RegisterScreen;