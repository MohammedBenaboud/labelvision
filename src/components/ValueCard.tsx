import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../utils/theme';
import { t } from '../utils/translate';

interface ValueCardProps {
  label: string;
  value: string | number;
  unit?: string;
  status?: 'normal' | 'high' | 'low';
}

export const ValueCard: React.FC<ValueCardProps> = ({ label, value, unit, status }) => (
  <View style={[styles.card, status && styles[status]]}>
    <Text style={styles.label}>{t(label)}</Text>
    <Text style={styles.value}>{value} {unit}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.radius.md,
    padding: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  label: {
    fontSize: theme.font.size.md,
    color: theme.colors.text,
    marginBottom: 4,
  },
  value: {
    fontSize: theme.font.size.lg,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  normal: { borderColor: theme.colors.success, borderWidth: 2 },
  high: { borderColor: theme.colors.error, borderWidth: 2 },
  low: { borderColor: theme.colors.warning, borderWidth: 2 },
});
