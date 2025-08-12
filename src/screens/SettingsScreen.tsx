import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useLanguageStore } from '../hooks/useLanguageStore';
import { useHealthStore } from '../hooks/useHealthStore';
import { useAuth } from '../hooks/AuthContext';
import config from '../config/config';

const SettingsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { translate, language, changeLanguage } = useLanguageStore();
  const { isPremium } = useHealthStore();
  const { logout } = useAuth();
  
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [biometric, setBiometric] = useState(false);
  const [autoSync, setAutoSync] = useState(true);

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
    { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  ];

  const handleLanguageChange = (langCode: string) => {
    changeLanguage(langCode as any);
    setShowLanguageModal(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all your data. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive', 
          onPress: () => {
            Alert.alert('Account Deleted', 'Your account has been deleted.');
            logout();
          }
        },
      ]
    );
  };

  const SettingItem = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    showArrow = true,
    rightElement 
  }: {
    icon: string;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    showArrow?: boolean;
    rightElement?: React.ReactNode;
  }) => (
    <TouchableOpacity style={styles.settingItem} onPress={onPress}>
      <View style={styles.settingLeft}>
        <View style={styles.settingIcon}>
          <Ionicons name={icon as any} size={20} color={config.theme.colors.primary} />
        </View>
        <View style={styles.settingContent}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightElement || (showArrow && (
        <Ionicons name="chevron-forward" size={16} color={config.theme.colors.textLight} />
      ))}
    </TouchableOpacity>
  );

  const SwitchItem = ({ 
    icon, 
    title, 
    subtitle, 
    value, 
    onValueChange 
  }: {
    icon: string;
    title: string;
    subtitle?: string;
    value: boolean;
    onValueChange: (value: boolean) => void;
  }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingLeft}>
        <View style={styles.settingIcon}>
          <Ionicons name={icon as any} size={20} color={config.theme.colors.primary} />
        </View>
        <View style={styles.settingContent}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: config.theme.colors.border, true: config.theme.colors.primary }}
        thumbColor={value ? 'white' : config.theme.colors.textLight}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={config.theme.colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{translate('Settings')}</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          
          {!isPremium && (
            <SettingItem
              icon="diamond"
              title="Upgrade to Premium"
              subtitle="Get unlimited access to all features"
              onPress={() => navigation.navigate('Premium' as never)}
            />
          )}
          
          <SettingItem
            icon="person"
            title="Profile Information"
            subtitle="Update your personal details"
            onPress={() => {}}
          />
          
          <SettingItem
            icon="key"
            title="Change Password"
            subtitle="Update your account password"
            onPress={() => {}}
          />
        </View>

        {/* App Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Settings</Text>
          
          <SettingItem
            icon="language"
            title={translate('language')}
            subtitle={languages.find(lang => lang.code === language)?.name}
            onPress={() => setShowLanguageModal(true)}
          />
          
          <SwitchItem
            icon="notifications"
            title="Notifications"
            subtitle="Receive push notifications"
            value={notifications}
            onValueChange={setNotifications}
          />
          
          <SwitchItem
            icon="moon"
            title="Dark Mode"
            subtitle="Switch to dark theme"
            value={darkMode}
            onValueChange={setDarkMode}
          />
          
          <SwitchItem
            icon="finger-print"
            title="Biometric Login"
            subtitle="Use fingerprint or face ID"
            value={biometric}
            onValueChange={setBiometric}
          />
        </View>

        {/* Health Data */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Health Data</Text>
          
          <SwitchItem
            icon="sync"
            title="Auto Sync"
            subtitle="Automatically sync with health apps"
            value={autoSync}
            onValueChange={setAutoSync}
          />
          
          <SettingItem
            icon="medical"
            title="Health Permissions"
            subtitle="Manage health data access"
            onPress={() => {}}
          />
          
          <SettingItem
            icon="download"
            title="Export Data"
            subtitle="Download your health data"
            onPress={() => {
              Alert.alert('Export Data', 'Your data export will be available shortly.');
            }}
          />
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          
          <SettingItem
            icon="help-circle"
            title="Help & Support"
            subtitle="Get help and contact support"
            onPress={() => {}}
          />
          
          <SettingItem
            icon="chatbubble"
            title="Send Feedback"
            subtitle="Share your thoughts with us"
            onPress={() => {}}
          />
          
          <SettingItem
            icon="star"
            title="Rate App"
            subtitle="Rate us on the App Store"
            onPress={() => {}}
          />
        </View>

        {/* Legal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Legal</Text>
          
          <SettingItem
            icon="document-text"
            title="Terms of Service"
            subtitle="Read our terms and conditions"
            onPress={() => {}}
          />
          
          <SettingItem
            icon="shield-checkmark"
            title="Privacy Policy"
            subtitle="Learn how we protect your data"
            onPress={() => {}}
          />
          
          <SettingItem
            icon="information-circle"
            title="About"
            subtitle={`LabVision v${config.app.version}`}
            showArrow={false}
          />
        </View>

        {/* Account Actions */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out" size={20} color={config.theme.colors.error} />
            <Text style={styles.logoutText}>{translate('logout')}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
            <Ionicons name="trash" size={20} color={config.theme.colors.error} />
            <Text style={styles.deleteText}>Delete Account</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Language Selection Modal */}
      <Modal
        visible={showLanguageModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Language</Text>
              <TouchableOpacity onPress={() => setShowLanguageModal(false)}>
                <Ionicons name="close" size={24} color={config.theme.colors.text} />
              </TouchableOpacity>
            </View>
            
            {languages.map((lang) => (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.languageItem,
                  language === lang.code && styles.languageItemSelected
                ]}
                onPress={() => handleLanguageChange(lang.code)}
              >
                <Text style={styles.languageFlag}>{lang.flag}</Text>
                <Text style={styles.languageName}>{lang.name}</Text>
                {language === lang.code && (
                  <Ionicons name="checkmark" size={20} color={config.theme.colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: config.theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: config.theme.colors.backgroundLight,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  backButton: {
    padding: 8,
    marginRight: 10,
  },
  headerTitle: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
  },
  content: {
    flex: 1,
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: config.theme.font.size.md,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginHorizontal: 20,
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: config.theme.colors.backgroundLight,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: config.theme.colors.border,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: config.theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: config.theme.font.size.md,
    fontWeight: '600',
    color: config.theme.colors.text,
  },
  settingSubtitle: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
    marginTop: 2,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: config.theme.colors.backgroundLight,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: config.theme.colors.border,
  },
  logoutText: {
    fontSize: config.theme.font.size.md,
    fontWeight: '600',
    color: config.theme.colors.error,
    marginLeft: 15,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: config.theme.colors.backgroundLight,
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  deleteText: {
    fontSize: config.theme.font.size.md,
    fontWeight: '600',
    color: config.theme.colors.error,
    marginLeft: 15,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: config.theme.colors.backgroundLight,
    borderTopLeftRadius: config.theme.radius.lg,
    borderTopRightRadius: config.theme.radius.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: config.theme.colors.border,
  },
  modalTitle: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: config.theme.colors.border,
  },
  languageItemSelected: {
    backgroundColor: config.theme.colors.background,
  },
  languageFlag: {
    fontSize: 24,
    marginRight: 15,
  },
  languageName: {
    fontSize: config.theme.font.size.md,
    color: config.theme.colors.text,
    flex: 1,
  },
});

export default SettingsScreen;