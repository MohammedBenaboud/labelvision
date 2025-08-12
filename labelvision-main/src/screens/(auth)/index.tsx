import React from 'react';
import { View, Text, Button } from 'react-native';
import { useAuthStore } from '../../hooks/useAuthStore';
import { t } from '../../utils/translate';

const AuthIndex: React.FC = () => {
  const { login } = useAuthStore();
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>{t('welcome')}</Text>
      <Button title={t('login')} onPress={() => login('test@email.com', 'password')} />
    </View>
  );
};

export default AuthIndex;
