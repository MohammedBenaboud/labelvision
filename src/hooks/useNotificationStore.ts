import { useState } from 'react';
import * as Notifications from 'expo-notifications';

export const useNotificationStore = () => {
  const [permission, setPermission] = useState<'granted' | 'denied' | 'undetermined'>('undetermined');
  const [mode, setMode] = useState<'silent' | 'system'>('system');

  const requestPermission = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    setPermission(status);
  };

  const changeMode = (newMode: 'silent' | 'system') => setMode(newMode);

  return { permission, mode, requestPermission, changeMode };
};
