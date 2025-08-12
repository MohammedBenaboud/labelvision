import { useState } from 'react';
import * as Notifications from 'expo-notifications';

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  date: string;
  read: boolean;
}

export const useNotificationStore = () => {
  const [permission, setPermission] = useState<'granted' | 'denied' | 'undetermined'>('undetermined');
  const [mode, setMode] = useState<'silent' | 'system'>('system');
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const requestPermission = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    setPermission(status);
  };

  const changeMode = (newMode: 'silent' | 'system') => setMode(newMode);

  const fetchNotifications = async (): Promise<NotificationItem[]> => {
    // Mock notifications for now - replace with actual notification fetching logic
    const mockNotifications: NotificationItem[] = [
      {
        id: '1',
        title: 'Lab Results Ready',
        body: 'Your recent blood test results are now available',
        date: new Date().toISOString(),
        read: false
      },
      {
        id: '2',
        title: 'Appointment Reminder',
        body: 'You have an appointment tomorrow at 2:00 PM',
        date: new Date(Date.now() - 86400000).toISOString(),
        read: true
      }
    ];
    
    setNotifications(mockNotifications);
    return mockNotifications;
  };

  return { 
    permission, 
    mode, 
    notifications,
    requestPermission, 
    changeMode, 
    fetchNotifications 
  };
};
