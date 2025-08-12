import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface User {
  email: string;
  name: string;
  isPremium: boolean;
  photoUrl?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  initializing: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginAsGuest: () => Promise<void>;
  socialLogin: (provider: 'google' | 'apple' | 'icloud') => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>; // Add updateUser to context
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    checkAuthState();
  }, []);

  // Log every state change
  useEffect(() => {
    console.log('🔄 Auth state changed:', { 
      user: user?.email || 'null', 
      loading, 
      initializing 
    });
  }, [user, loading, initializing]);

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
      console.log('🔄 Starting login for:', email);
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
      console.log('💾 User saved to storage:', mockUser);
      setUser(mockUser);
      console.log('✅ Login successful! State updated.');
    } catch (error) {
      console.error('❌ Login error:', error);
      throw new Error('Login failed');
    } finally {
      setLoading(false);
    }
  };

  const loginAsGuest = async () => {
    setLoading(true);
    try {
      console.log('👤 Starting guest login...');
      await new Promise(resolve => setTimeout(resolve, 500)); // Quick guest login
      
      const guestUser: User = { 
        email: 'guest@labvision.com',
        name: 'Guest User',
        isPremium: false,
        photoUrl: 'https://ui-avatars.com/api/?name=Guest&background=6B7280&color=fff'
      };
      
      await AsyncStorage.setItem('user', JSON.stringify(guestUser));
      console.log('💾 Guest user saved to storage:', guestUser);
      setUser(guestUser);
      console.log('✅ Guest login successful! State updated.');
    } catch (error) {
      console.error('❌ Guest login error:', error);
      throw new Error('Guest login failed');
    } finally {
      setLoading(false);
    }
  };

  const socialLogin = async (provider: 'google' | 'apple' | 'icloud') => {
    setLoading(true);
    try {
      console.log(`📱 Starting ${provider} login...`);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate social auth
      
      const socialUser: User = { 
        email: `${provider}.user@labvision.com`,
        name: `${provider.charAt(0).toUpperCase() + provider.slice(1)} User`,
        isPremium: provider === 'apple' ? true : false, // Give Apple users premium for demo
        photoUrl: `https://ui-avatars.com/api/?name=${provider}&background=3B82F6&color=fff`
      };
      
      await AsyncStorage.setItem('user', JSON.stringify(socialUser));
      console.log('💾 Social user saved to storage:', socialUser);
      setUser(socialUser);
      console.log(`✅ ${provider} login successful! State updated.`);
    } catch (error) {
      console.error(`❌ ${provider} login error:`, error);
      throw new Error(`${provider} login failed`);
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string) => {
    setLoading(true);
    try {
      console.log('📝 Starting registration for:', email);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      
      const mockUser: User = { 
        email, 
        name, 
        isPremium: false,
        photoUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=3B82F6&color=fff`
      };
      
      await AsyncStorage.setItem('user', JSON.stringify(mockUser));
      console.log('💾 New user registered and saved:', mockUser);
      setUser(mockUser);
      console.log('✅ Registration successful! State updated.');
    } catch (error) {
      console.error('❌ Registration error:', error);
      throw new Error('Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      console.log('🚪 Starting logout...');
      await AsyncStorage.removeItem('user');
      setUser(null);
      console.log('✅ Logout successful! User cleared.');
    } catch (error) {
      console.error('❌ Logout error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Add this function to update user info
  const updateUser = async (updates: Partial<User>) => {
    if (!user) return;
    const updatedUser = { ...user, ...updates };
    await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const value: AuthContextType = {
    user,
    loading,
    initializing,
    login,
    loginAsGuest,
    socialLogin,
    register,
    logout,
    updateUser, // Provide updateUser in context
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthProvider;