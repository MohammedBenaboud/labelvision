import React from 'react';
import { View, Text } from 'react-native';
import { t } from '../utils/translate';

const Settings: React.FC = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <Text>{t('Settings')}</Text>
  </View>
);

export default Settings;
