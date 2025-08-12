import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Animated,
  Dimensions,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../hooks/AuthContext';
import { useLanguageStore } from '../hooks/useLanguageStore';
import config from '../config/config';

const { width, height } = Dimensions.get('window');

interface RouteParams {
  mode?: 'guest';
}

const LoginScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user, login, loginAsGuest, socialLogin, loading } = useAuth();
  const { translate } = useLanguageStore();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isGuestMode, setIsGuestMode] = useState((route.params as RouteParams)?.mode === 'guest');

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const logoScale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleLogin = async () => {
    console.log('🔑 Login attempt:', { email, password: password ? '***' : 'empty' });
    
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      console.log('🔄 Calling login function...');
      await login(email, password);
      console.log('✅ Login successful!');
    } catch (error) {
      console.error('❌ Login failed:', error);
      Alert.alert('Login Failed', 'Invalid credentials');
    }
  };

  const handleGuestLogin = async () => {
    console.log('👤 Guest login attempt...');
    try {
      await loginAsGuest();
      console.log('✅ Guest login successful!');
    } catch (error) {
      console.error('❌ Guest login failed:', error);
      Alert.alert('Guest Login Failed', 'Please try again or use email login');
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'apple' | 'icloud') => {
    console.log(`📱 ${provider} login attempt...`);
    try {
      await socialLogin(provider);
      console.log(`✅ ${provider} login successful!`);
    } catch (error) {
      console.error(`❌ ${provider} login failed:`, error);
      const providerName = provider.charAt(0).toUpperCase() + provider.slice(1);
      Alert.alert('Login Failed', `Unable to sign in with ${providerName}. Please try again.`);
    }
  };

  const handleDemoFill = () => {
    setEmail('demo@labvision.com');
    setPassword('demo123');
  };

  const handleClearStorage = async () => {
    try {
      await AsyncStorage.clear();
      console.log('🗑️ AsyncStorage cleared');
      Alert.alert('Debug', 'Storage cleared - app will reload');
    } catch (error) {
      console.error('❌ Error clearing storage:', error);
    }
  };

  return (
    <View style={styles.container}>
      {/* Background Gradient */}
      <LinearGradient
        colors={['#2D1B69', '#11998E', '#38E5B4']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Blur Overlay */}
      <View style={styles.blurOverlay} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo Section */}
        <Animated.View
          style={[
            styles.logoSection,
            {
              opacity: fadeAnim,
              transform: [
                { scale: logoScale },
                { translateY: slideAnim }
              ],
            },
          ]}
        >
          <View style={styles.logoContainer}>
            <View style={styles.logoBackground}>
              <Text style={styles.logoText}>L</Text>
            </View>
          </View>
          <Text style={styles.title}>Sign in to your account</Text>
        </Animated.View>

        {/* Social Login Buttons */}
        <Animated.View
          style={[
            styles.socialSection,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <TouchableOpacity
            style={styles.socialButton}
            onPress={() => handleSocialLogin('google')}
            disabled={loading}
          >
            <View style={styles.socialIconContainer}>
              <Text style={styles.googleIcon}>G</Text>
            </View>
            <Text style={styles.socialButtonText}>Sign In With Google</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.socialButton}
            onPress={() => handleSocialLogin('apple')}
            disabled={loading}
          >
            <Ionicons name="logo-apple" size={18} color="white" />
            <Text style={styles.socialButtonText}>Sign In With Apple</Text>
          </TouchableOpacity>

          {Platform.OS === 'ios' && (
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => handleSocialLogin('icloud')}
              disabled={loading}
            >
              <Ionicons name="cloud" size={18} color="white" />
              <Text style={styles.socialButtonText}>Sign In With iCloud</Text>
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* Divider */}
        <Animated.View
          style={[
            styles.dividerContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>Or continue with</Text>
          <View style={styles.dividerLine} />
        </Animated.View>

        {/* Form Section */}
        <Animated.View
          style={[
            styles.formSection,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Email address"
              placeholderTextColor="rgba(255,255,255,0.6)"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="rgba(255,255,255,0.6)"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCorrect={false}
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons
                name={showPassword ? 'eye-off' : 'eye'}
                size={20}
                color="rgba(255,255,255,0.6)"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.forgotPassword}>
            <Text style={styles.forgotPasswordText}>Forgot password?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#2D1B69" />
            ) : (
              <Text style={styles.continueButtonText}>Continue</Text>
            )}
          </TouchableOpacity>

          {/* Guest Mode Button */}
          <TouchableOpacity
            style={styles.guestButton}
            onPress={handleGuestLogin}
            disabled={loading}
          >
            <Ionicons name="person-outline" size={16} color="rgba(255,255,255,0.8)" />
            <Text style={styles.guestButtonText}>Continue as Guest</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Bottom Section */}
        <Animated.View
          style={[
            styles.bottomSection,
            {
              opacity: fadeAnim,
            },
          ]}
        >
          <Text style={styles.bottomText}>
            Don't have an account?{' '}
            <Text
              style={styles.signUpLink}
              onPress={() => navigation.navigate('Register' as never)}
            >
              Sign Up
            </Text>
          </Text>
        </Animated.View>

        {/* Debug Info */}
        <View style={styles.debugInfo}>
          <Text style={styles.debugText}>
            Debug: User = {user ? user.email : 'null'} | Loading = {loading ? 'true' : 'false'}
          </Text>
          <TouchableOpacity 
            style={styles.clearButton} 
            onPress={handleClearStorage}
          >
            <Text style={styles.clearButtonText}>Clear Storage</Text>
          </TouchableOpacity>
        </View>

        {/* Demo Info */}
        <TouchableOpacity style={styles.demoInfo} onPress={handleDemoFill}>
          <Text style={styles.demoText}>Quick Test: Tap to fill demo credentials</Text>
          <Text style={styles.demoSubtext}>Or try: Guest • Google • Apple • iCloud</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  blurOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 30,
    paddingTop: 80,
    paddingBottom: 40,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 50,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logoBackground: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#3B82F6',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  logoText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
  },
  socialSection: {
    marginBottom: 30,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 25,
    paddingVertical: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    ...Platform.select({
      ios: {
        shadowColor: 'rgba(255,255,255,0.3)',
        shadowOpacity: 0.3,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 2 },
      },
      android: {
        elevation: 2,
      },
    }),
  },
  socialIconContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  googleIcon: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#4285F4',
  },
  socialButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 30,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  dividerText: {
    color: 'rgba(255,255,255,0.7)',
    paddingHorizontal: 20,
    fontSize: 14,
  },
  formSection: {
    marginBottom: 40,
  },
  inputContainer: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: 'rgba(255,255,255,0.1)',
        shadowOpacity: 0.5,
        shadowRadius: 3,
        shadowOffset: { width: 0, height: 1 },
      },
      android: {
        elevation: 1,
      },
    }),
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: 'white',
  },
  eyeIcon: {
    padding: 5,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 30,
  },
  forgotPasswordText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
  },
  continueButton: {
    backgroundColor: 'white',
    borderRadius: 25,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 5 },
      },
      android: {
        elevation: 5,
      },
    }),
  },
  continueButtonText: {
    color: '#2D1B69',
    fontSize: 18,
    fontWeight: 'bold',
  },
  guestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 25,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  guestButtonText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  bottomSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  bottomText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16,
  },
  signUpLink: {
    color: 'white',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  debugInfo: {
    alignItems: 'center',
    paddingVertical: 8,
    backgroundColor: 'rgba(255,0,0,0.2)',
    borderRadius: 15,
    marginTop: 20,
    marginBottom: 10,
  },
  debugText: {
    color: 'white',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    marginBottom: 8,
  },
  clearButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  clearButtonText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  demoInfo: {
    alignItems: 'center',
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    marginTop: 10,
  },
  demoText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  demoSubtext: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 4,
  },
});

export default LoginScreen;