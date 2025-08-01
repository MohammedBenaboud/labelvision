import React from 'react';
import { View, Text } from 'react-native';
import { t } from '../../utils/translate';

const HomeScreen: React.FC = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <Text>{t('Home')}</Text>
  </View>
);

export default HomeScreen;
