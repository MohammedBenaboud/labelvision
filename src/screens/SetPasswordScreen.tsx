import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import supabase from '../services/supabase';
import { useAuth } from '../hooks/AuthContext';

const SetPasswordScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user, setPendingSetPassword, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSet = async () => {
    if (!password || password.length < 6) return Alert.alert('Error', 'Password must be at least 6 characters');
    if (password !== confirm) return Alert.alert('Error', 'Passwords do not match');
    setSaving(true);
    try {
      // Set password and update name in Supabase auth metadata
      const { error } = await supabase.auth.updateUser({ password, data: { name } });
      if (error) throw error;
      await updateUser({ name });
      await setPendingSetPassword(false);
      Alert.alert('Success', 'Password saved');
      // Navigate to main app
      // @ts-ignore
      navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to save password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Finish account setup</Text>
      <Text style={styles.subtitle}>Signed in as {user?.email}</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Your name"
          placeholderTextColor="rgba(255,255,255,0.7)"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="rgba(255,255,255,0.7)"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          autoCapitalize="none"
          textContentType="newPassword"
          underlineColorAndroid="transparent"
        />
      </View>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Confirm Password"
          placeholderTextColor="rgba(255,255,255,0.7)"
          secureTextEntry
          value={confirm}
          onChangeText={setConfirm}
          autoCapitalize="none"
          textContentType="newPassword"
          underlineColorAndroid="transparent"
        />
      </View>
      <TouchableOpacity style={[styles.button, saving && { opacity: 0.6 }]} onPress={handleSet} disabled={saving}>
        <Text style={styles.buttonText}>{saving ? 'Saving...' : 'Save'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#2D1B69' },
  title: { color: 'white', fontSize: 22, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { color: 'rgba(255,255,255,0.8)', marginBottom: 20 },
  inputContainer: { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 25, paddingHorizontal: 20, paddingVertical: 16, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  input: { color: 'white', fontSize: 16 },
  button: { backgroundColor: 'white', borderRadius: 25, paddingVertical: 16, alignItems: 'center' },
  buttonText: { color: '#2D1B69', fontSize: 18, fontWeight: 'bold' },
});

export default SetPasswordScreen;