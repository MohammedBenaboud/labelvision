import React from 'react';
import { View, Text } from 'react-native';
import { t } from '../../utils/translate';

const Upload: React.FC = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <Text>{t('Upload your report')}</Text>
  </View>
);

export default Upload;
