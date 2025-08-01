import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../utils/theme';
import { t } from '../utils/translate';
import { Report } from '../hooks/useReportStore';

interface ReportCardProps {
  report: Report;
  onPress?: () => void;
}

export const ReportCard: React.FC<ReportCardProps> = ({ report, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={onPress}>
    <Text style={styles.date}>{new Date(report.date).toLocaleDateString()}</Text>
    <Text style={styles.text}>{t('Report')}</Text>
    <Text style={styles.ocr}>{report.ocrText.slice(0, 60)}...</Text>
  </TouchableOpacity>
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
  date: {
    fontSize: theme.font.size.sm,
    color: theme.colors.info,
    marginBottom: 4,
  },
  text: {
    fontSize: theme.font.size.md,
    color: theme.colors.text,
    fontWeight: 'bold',
  },
  ocr: {
    fontSize: theme.font.size.sm,
    color: theme.colors.text,
    marginTop: 8,
  },
});
