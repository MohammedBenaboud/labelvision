import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/AuthContext';
import AuthProvider from '../hooks/AuthContext';
import { useLanguageStore, LanguageProvider } from '../hooks/useLanguageStore';

// Auth Screens
import WelcomeScreen from '../screens/(auth)/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';

// Tab Screens
import HomeScreen from '../screens/(tabs)/home';
import UploadScreen from '../screens/(tabs)/upload';
import AdviceScreen from '../screens/(tabs)/advice';
import ProfileScreen from '../screens/(tabs)/profile';

// Test Screen
import TestHomeScreen from '../screens/TestHomeScreen';

// Additional Screens
import SettingsScreen from '../screens/SettingsScreen';
import PremiumScreen from '../screens/premium';
import ResultsScreen from '../screens/ResultsScreen';
import AnalysisScreen from '../screens/AnalysisScreen';
import HealthDetailsScreen from '../screens/HealthDetailsScreen';
import AppointmentsScreen from '../screens/AppointmentsScreen';
import ReportsGridScreen from '../screens/ReportsGridScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TabNavigator: React.FC = () => {
  const { translate } = useLanguageStore();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Upload') {
            iconName = focused ? 'camera' : 'camera-outline';
          } else if (route.name === 'Advice') {
            iconName = focused ? 'medical' : 'medical-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          } else {
            iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#3498db',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ tabBarLabel: translate('Home') }}
      />
      <Tab.Screen 
        name="Upload" 
        component={UploadScreen}
        options={{ tabBarLabel: translate('Upload') }}
      />
      <Tab.Screen 
        name="Advice" 
        component={AdviceScreen}
        options={{ tabBarLabel: translate('Advice') }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ tabBarLabel: translate('Profile') }}
      />
    </Tab.Navigator>
  );
};

const AppStackNavigator: React.FC = () => {
  const { user, initializing, pendingSetPassword } = useAuth();
  
  console.log('🔄 AppStackNavigator render:', { user: user ? user.email : 'null', initializing, pendingSetPassword });

  // Show loading screen while checking authentication state
  if (initializing) {
    console.log('⏳ Showing initializing screen');
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#2D1B69' }}>
        <ActivityIndicator size="large" color="white" />
        <Text style={{ color: 'white', marginTop: 20, fontSize: 18 }}>Loading...</Text>
        <Text style={{ color: 'rgba(255,255,255,0.7)', marginTop: 10, fontSize: 14 }}>
          Checking authentication...
        </Text>
      </View>
    );
  }

  console.log('📱 Rendering navigation for:', user ? 'authenticated user' : 'guest/unauthenticated');

  return (
    <Stack.Navigator 
      screenOptions={{ headerShown: false }}
      // Reset stack when auth state changes
      key={user ? 'authenticated' : 'unauthenticated'}
    >
      {!user ? (
        // Authentication Stack
        <>
          <Stack.Screen 
            name="Login" 
            component={LoginScreen}
            options={{
              gestureEnabled: false, // Start with login directly
              animationTypeForReplace: 'push',
            }}
          />
          <Stack.Screen 
            name="Register" 
            component={RegisterScreen}
            options={{
              gestureEnabled: true,
            }}
          />
          <Stack.Screen name="Terms" component={require('../screens/TermsScreen').default} />
          <Stack.Screen name="Privacy" component={require('../screens/PrivacyScreen').default} />
          <Stack.Screen name="SetPassword" component={require('../screens/SetPasswordScreen').default} />
        </>
      ) : (
        // Main App Stack - ACTUAL LABVISION APP
        <>
          {pendingSetPassword ? (
            <Stack.Screen name="SetPassword" component={require('../screens/SetPasswordScreen').default} />
          ) : (
            <Stack.Screen 
              name="Main" 
              component={TabNavigator}
              options={{
                gestureEnabled: false, // Prevent swipe back to login
              }}
            />
          )}
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="Premium" component={PremiumScreen} />
          <Stack.Screen name="Results" component={ResultsScreen} />
          <Stack.Screen name="Analysis" component={AnalysisScreen} />
          <Stack.Screen name="HealthDetails" component={HealthDetailsScreen} />
          <Stack.Screen name="AppointmentsCalendar" component={AppointmentsScreen} />
          <Stack.Screen name="ReportsGrid" component={ReportsGridScreen} />
          <Stack.Screen name="ReportDetail" component={require('../screens/ReportDetailScreen').default} />
          <Stack.Screen name="ReportValueDetail" component={require('../screens/ReportValueDetailScreen').default} />
          <Stack.Screen name="Notifications" component={require('../screens/NotificationsScreen').default} />
          <Stack.Screen name="DoctorSelection" component={require('../screens/DoctorSelection').default} />
          <Stack.Screen name="AIChatbot" component={require('../screens/AIChatbot').default} />
          <Stack.Screen name="ActivityDetail" component={require('../screens/ActivityDetailScreen').default} />
        </>
      )}
    </Stack.Navigator>
  );
};

const AppNavigator: React.FC = () => {
  return (
    <AuthProvider>
      <LanguageProvider>
        <NavigationContainer>
          <AppStackNavigator />
        </NavigationContainer>
      </LanguageProvider>
    </AuthProvider>
  );
};

export default AppNavigator;