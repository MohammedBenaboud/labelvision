import React from 'react';
import { View, Text } from 'react-native';
import { t } from '../utils/translate';

const Premium: React.FC = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <Text>{t('Upgrade to Premium')}</Text>
  </View>
);

export default Premium;
