import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../utils/theme';
import { t } from '../utils/translate';

interface StatusBadgeProps {
  status: 'normal' | 'high' | 'low' | 'pro';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => (
  <View style={[styles.badge, styles[status]]}>
    <Text style={styles.text}>{t(status)}</Text>
  </View>
);

const styles = StyleSheet.create({
  badge: {
    borderRadius: theme.radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 4,
    alignSelf: 'flex-start',
    margin: 2,
  },
  text: {
    color: theme.colors.textLight,
    fontWeight: 'bold',
    fontSize: theme.font.size.sm,
  },
  normal: { backgroundColor: theme.colors.success },
  high: { backgroundColor: theme.colors.error },
  low: { backgroundColor: theme.colors.warning },
  pro: { backgroundColor: theme.colors.pro },
});
