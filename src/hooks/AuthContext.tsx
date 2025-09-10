import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import supabase from '../services/supabase';
import { makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';

// Ensure in-app browser completes the session on iOS
WebBrowser.maybeCompleteAuthSession();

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
  pendingSetPassword: boolean;
  setPendingSetPassword: (v: boolean) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  loginAsGuest: () => Promise<void>;
  socialLogin: (provider: 'google' | 'apple' | 'icloud') => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

function mapSupabaseUser(su: any): User {
  const email: string = su?.email || 'unknown@labvision.com';
  const meta = su?.user_metadata || {};
  const name: string = meta.name || email.split('@')[0].replace('.', ' ');
  const photoUrl: string | undefined = meta.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=3B82F6&color=fff`;
  const isPremium: boolean = Boolean(meta.isPremium);
  return { email, name, isPremium, photoUrl };
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [pendingSetPassword, _setPendingSetPassword] = useState(false);

  useEffect(() => {
    // Initial session load + subscribe to auth state changes
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const sUser = data.session?.user;
        if (sUser) {
          const mapped = mapSupabaseUser(sUser);
          await AsyncStorage.setItem('user', JSON.stringify(mapped));
          setUser(mapped);
        } else {
          // Fallback to any locally stored (guest) user
          const stored = await AsyncStorage.getItem('user');
          setUser(stored ? JSON.parse(stored) : null);
        }
      } catch (e) {
        console.warn('Auth init error:', e);
      } finally {
        setInitializing(false);
      }
    })();

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const sUser = session?.user;
      if (sUser) {
        const mapped = mapSupabaseUser(sUser);
        await AsyncStorage.setItem('user', JSON.stringify(mapped));
        setUser(mapped);
        // If this sign-in came from OAuth and we want to force password setup, check flag
        const flag = await AsyncStorage.getItem('pending_set_password');
        _setPendingSetPassword(flag === '1');
      } else {
        // If signed out from Supabase, clear stored non-guest user but keep guest if present
        const stored = await AsyncStorage.getItem('user');
        const parsed = stored ? JSON.parse(stored) : null;
        if (parsed?.email === 'guest@labvision.com') {
          setUser(parsed);
        } else {
          await AsyncStorage.removeItem('user');
          setUser(null);
        }
        _setPendingSetPassword(false);
      }
    });

    return () => {
      sub.subscription?.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const sUser = data.user;
      if (!sUser) throw new Error('No user returned');
      const mapped = mapSupabaseUser(sUser);
      await AsyncStorage.setItem('user', JSON.stringify(mapped));
      setUser(mapped);
    } catch (error: any) {
      console.error('Login error:', error?.message || error);
      throw new Error(error?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const loginAsGuest = async () => {
    setLoading(true);
    try {
      const guestUser: User = {
        email: 'guest@labvision.com',
        name: 'Guest User',
        isPremium: false,
        photoUrl: 'https://ui-avatars.com/api/?name=Guest&background=6B7280&color=fff',
      };
      await AsyncStorage.setItem('user', JSON.stringify(guestUser));
      setUser(guestUser);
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
      await AsyncStorage.setItem('pending_set_password', '1');
      _setPendingSetPassword(true);

      // Build redirect for Expo Go via proxy
      const redirectTo = makeRedirectUri({ useProxy: true });

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: provider === 'icloud' ? 'apple' : provider,
        options: {
          redirectTo,
          skipBrowserRedirect: false,
          scopes: provider === 'apple' ? 'name email' : undefined,
          queryParams: provider === 'apple' ? { response_mode: 'form_post' } : undefined,
        },
      });

      if (error) throw error;

      // In Expo Go, a browser will open. We rely on Supabase's session listener to catch the session.
    } catch (e: any) {
      console.warn('Social login error:', e?.message || e);
      await AsyncStorage.removeItem('pending_set_password');
      _setPendingSetPassword(false);
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name },
          emailRedirectTo: undefined, // add your app link if using email confirmation
        },
      });
      if (error) throw error;

      // Depending on your Supabase settings, email confirmation may be required.
      // If a session is returned, user is signed in; otherwise, show a message to verify email.
      if (data.session?.user) {
        const mapped = mapSupabaseUser(data.session.user);
        await AsyncStorage.setItem('user', JSON.stringify(mapped));
        setUser(mapped);
      } else {
        // No session yet (email confirm). Store a minimal local state so UI can react if needed.
        const pendingUser: User = {
          email,
          name,
          isPremium: false,
          photoUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=3B82F6&color=fff`,
        };
        await AsyncStorage.setItem('user_pending_verification', JSON.stringify(pendingUser));
      }
    } catch (error: any) {
      console.error('Registration error:', error?.message || error);
      throw new Error(error?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await supabase.auth.signOut();
      await AsyncStorage.removeItem('user');
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (updates: Partial<User>) => {
    if (!user) return;
    try {
      // Update Supabase user metadata only if a valid session exists
      const metaUpdates: Record<string, any> = {};
      if (typeof updates.name !== 'undefined') metaUpdates.name = updates.name;
      if (typeof updates.photoUrl !== 'undefined') metaUpdates.photoUrl = updates.photoUrl;
      if (typeof updates.isPremium !== 'undefined') metaUpdates.isPremium = updates.isPremium;

      if (Object.keys(metaUpdates).length > 0) {
        try {
          const { data } = await supabase.auth.getSession();
          const hasSession = Boolean(data?.session?.user);
          if (hasSession) {
            const { error } = await supabase.auth.updateUser({ data: metaUpdates });
            if (error) throw error;
          } else {
            // No Supabase session (e.g., guest user or Expo Go without auth) → skip remote update
            console.warn('Skipping remote user update: no Supabase session. Applying local update only.');
          }
        } catch (innerErr: any) {
          // Gracefully handle missing session errors
          if (String(innerErr?.name || innerErr?.message || '').includes('AuthSessionMissingError')) {
            console.warn('Supabase session missing; applying local update only.');
          } else {
            console.warn('Remote update failed; applying local update only:', innerErr);
          }
        }
      }

      const updatedUser = { ...user, ...updates };
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
    } catch (e) {
      console.error('Update user error:', e);
      // Do not rethrow to avoid UI error spam when offline/guest
    }
  };

  const setPendingSetPassword = async (v: boolean) => {
    if (v) {
      await AsyncStorage.setItem('pending_set_password', '1');
    } else {
      await AsyncStorage.removeItem('pending_set_password');
    }
    _setPendingSetPassword(v);
  };

  const value: AuthContextType = {
    user,
    loading,
    initializing,
    pendingSetPassword,
    setPendingSetPassword,
    login,
    loginAsGuest,
    socialLogin,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthProvider;