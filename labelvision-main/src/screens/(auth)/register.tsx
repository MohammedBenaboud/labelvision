import React from 'react';
import { View, Text, Button } from 'react-native';
import { useAuthStore } from '../../hooks/useAuthStore';
import { t } from '../../utils/translate';

const Register: React.FC = () => {
  const { register } = useAuthStore();
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>{t('register')}</Text>
      <Button title={t('register')} onPress={() => register('test@email.com', 'password', 'Test User')} />
    </View>
  );
};

export default Register;
