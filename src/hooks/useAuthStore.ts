import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface User {
  email: string;
  name: string;
  isPremium: boolean;
  photoUrl?: string;
}

export const useAuthStore = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    console.log('🔍 Checking auth state...');
    try {
      const userData = await AsyncStorage.getItem('user');
      console.log('📱 AsyncStorage user data:', userData);
      if (userData) {
        const parsedUser = JSON.parse(userData);
        console.log('✅ Found existing user:', parsedUser.email);
        setUser(parsedUser);
      } else {
        console.log('👤 No existing user found');
        setUser(null);
      }
    } catch (error) {
      console.error('❌ Error checking auth state:', error);
      setUser(null);
    } finally {
      console.log('🏁 Auth initialization complete');
      setInitializing(false);
    }
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      // Mock login logic - in production, this would call your API
      await new Promise(resolve => setTimeout(resolve, 800)); // Simulate API call
      
      const mockUser: User = { 
        email, 
        name: email === 'demo@labvision.com' ? 'Demo User' : 
              email === 'guest@labvision.com' ? 'Guest User' : 
              email.split('@')[0].replace('.', ' '),
        isPremium: email === 'demo@labvision.com' ? true : false,
        photoUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(email)}&background=3B82F6&color=fff`
      };
      
      await AsyncStorage.setItem('user', JSON.stringify(mockUser));
      setUser(mockUser);
    } catch (error) {
      throw new Error('Login failed');
    } finally {
      setLoading(false);
    }
  };

  const loginAsGuest = async () => {
    setLoading(true);
    try {
      console.log('Starting guest login...');
      await new Promise(resolve => setTimeout(resolve, 500)); // Quick guest login
      
      const guestUser: User = { 
        email: 'guest@labvision.com',
        name: 'Guest User',
        isPremium: false,
        photoUrl: 'https://ui-avatars.com/api/?name=Guest&background=6B7280&color=fff'
      };
      
      await AsyncStorage.setItem('user', JSON.stringify(guestUser));
      setUser(guestUser);
      console.log('Guest login successful!', guestUser);
    } catch (error) {
      console.error('Guest login error:', error);
      throw new Error('Guest login failed');
    } finally {
      setLoading(false);
    }
  };

  const socialLogin = async (provider: 'google' | 'apple' | 'icloud') => {
    setLoading(true);
    try {
      console.log(`Starting ${provider} login...`);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate social auth
      
      const socialUser: User = { 
        email: `${provider}.user@labvision.com`,
        name: `${provider.charAt(0).toUpperCase() + provider.slice(1)} User`,
        isPremium: provider === 'apple' ? true : false, // Give Apple users premium for demo
        photoUrl: `https://ui-avatars.com/api/?name=${provider}&background=3B82F6&color=fff`
      };
      
      await AsyncStorage.setItem('user', JSON.stringify(socialUser));
      setUser(socialUser);
      console.log(`${provider} login successful!`, socialUser);
    } catch (error) {
      console.error(`${provider} login error:`, error);
      throw new Error(`${provider} login failed`);
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string) => {
    setLoading(true);
    try {
      // Mock registration logic
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      
      const mockUser: User = { 
        email, 
        name, 
        isPremium: false,
        photoUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=3B82F6&color=fff`
      };
      
      await AsyncStorage.setItem('user', JSON.stringify(mockUser));
      setUser(mockUser);
    } catch (error) {
      throw new Error('Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await AsyncStorage.removeItem('user');
      setUser(null);
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      setLoading(false);
    }
  };

  return { 
    user, 
    loading, 
    initializing, 
    login,
    loginAsGuest,
    socialLogin,
    register, 
    logout 
  };
};
