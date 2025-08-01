import React from 'react';
import { NavigationContainer } from '@react-navigation/native';

import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../hooks/useAuthStore';
import AuthIndex from '../screens/(auth)/index';
import Register from '../screens/(auth)/register';
import TabsIndex from '../screens/(tabs)/index';
import Upload from '../screens/(tabs)/upload';
import Advice from '../screens/(tabs)/advice';
import Profile from '../screens/(tabs)/profile';
import Settings from '../screens/settings';
import Premium from '../screens/premium';

const Stack = createNativeStackNavigator();

const AppNavigator: React.FC = () => {
  const { user } = useAuthStore();

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <>
            <Stack.Screen name="AuthIndex" component={AuthIndex} />
            <Stack.Screen name="Register" component={Register} />
          </>
        ) : (
          <>
            <Stack.Screen name="TabsIndex" component={TabsIndex} />
            <Stack.Screen name="Upload" component={Upload} />
            <Stack.Screen name="Advice" component={Advice} />
            <Stack.Screen name="Profile" component={Profile} />
            <Stack.Screen name="Settings" component={Settings} />
            <Stack.Screen name="Premium" component={Premium} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;