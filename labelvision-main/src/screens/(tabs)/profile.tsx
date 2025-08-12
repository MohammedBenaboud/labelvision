import React from 'react';
import { View, Text } from 'react-native';
import { t } from '../../utils/translate';

const Profile: React.FC = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <Text>{t('Profile')}</Text>
  </View>
);

export default Profile;
