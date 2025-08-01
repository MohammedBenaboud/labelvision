import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from './home';
import Upload from './upload';
import Advice from './advice';
import Profile from './profile';
import { t } from '../../utils/translate';

const Tab = createBottomTabNavigator();

const TabsIndex: React.FC = () => (
  <Tab.Navigator>
    <Tab.Screen name={t('Home')} component={HomeScreen} />
    <Tab.Screen name={t('Upload')} component={Upload} />
    <Tab.Screen name={t('Advice')} component={Advice} />
    <Tab.Screen name={t('Profile')} component={Profile} />
  </Tab.Navigator>
);

export default TabsIndex;
