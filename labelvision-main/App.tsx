import React, { useEffect } from 'react';
import AppNavigator from './src/navigation/AppNavigator';
import { useAuthStore } from './src/hooks/useAuthStore';

export default function App() {
  const { login } = useAuthStore();

  useEffect(() => {
    // Set a mock user on startup
    login('test@email.com', 'password');
  }, []);

  return <AppNavigator />;
}
