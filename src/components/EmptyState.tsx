import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../utils/theme';
import { t } from '../utils/translate';

export const EmptyState: React.FC<{ message?: string }> = ({ message }) => (
  <View style={styles.container}>
    <Text style={styles.text}>{t(message || 'No data available')}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  text: {
    color: theme.colors.text,
    fontSize: theme.font.size.md,
    opacity: 0.6,
  },
});
