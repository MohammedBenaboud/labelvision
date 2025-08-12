import React from 'react';
import { View, Text } from 'react-native';
import { t } from '../../utils/translate';

const Advice: React.FC = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <Text>{t('Health advice')}</Text>
  </View>
);

export default Advice;
