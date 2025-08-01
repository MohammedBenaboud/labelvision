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

  useEffect(() => {
    AsyncStorage.getItem('user').then(data => {
      if (data) setUser(JSON.parse(data));
    });
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    // Mock login logic
    const mockUser: User = { email, name: 'User', isPremium: false };
    await AsyncStorage.setItem('user', JSON.stringify(mockUser));
    setUser(mockUser);
    setLoading(false);
  };

  const register = async (email: string, password: string, name: string) => {
    setLoading(true);
    const mockUser: User = { email, name, isPremium: false };
    await AsyncStorage.setItem('user', JSON.stringify(mockUser));
    setUser(mockUser);
    setLoading(false);
  };

  const logout = async () => {
    await AsyncStorage.removeItem('user');
    setUser(null);
  };

  return { user, loading, login, register, logout };
};
