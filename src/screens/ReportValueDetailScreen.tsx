import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import config from '../config/config';
import type { LabValue } from '../services/openai';

interface RouteParams {
  value: LabValue;
  reportId?: string;
}

const ReportValueDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { value } = (route.params || {}) as RouteParams;

  if (!value) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.emptyText}>Value not found.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerIconBtn}>
          <Ionicons name="arrow-back" size={24} color={config.theme.colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{value.name}</Text>
        <View style={styles.headerIconBtn} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Current value */}
        <View style={styles.card}>
          <Text style={styles.label}>Current Value</Text>
          <Text style={styles.valueText}>{value.value} {value.unit}</Text>
          <Text style={styles.status}>Status: {value.status.toUpperCase()}</Text>
          {value.reference_range ? (
            <Text style={styles.ref}>Reference: {value.reference_range}</Text>
          ) : null}
        </View>

        {/* Interpretation */}
        {value.interpretation ? (
          <View style={styles.card}>
            <Text style={styles.label}>What it means</Text>
            <Text style={styles.body}>{value.interpretation}</Text>
          </View>
        ) : null}

        {/* Advice placeholder – could be powered by AI for deeper info */}
        <View style={styles.card}>
          <Text style={styles.label}>General Advice</Text>
          <Text style={styles.body}>
            • Maintain a balanced diet and regular physical activity.
            {'\n'}• Stay hydrated and follow your clinician's recommendations.
            {'\n'}• Schedule follow-ups if levels remain outside the normal range.
          </Text>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: config.theme.colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 50, paddingBottom: 14, backgroundColor: config.theme.colors.backgroundLight,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  headerIconBtn: { padding: 8 },
  headerTitle: { fontSize: config.theme.font.size.lg, fontWeight: 'bold', color: config.theme.colors.text, maxWidth: '70%' },
  content: { flex: 1 },
  card: { backgroundColor: config.theme.colors.backgroundLight, margin: 16, padding: 16, borderRadius: config.theme.radius.lg },
  label: { color: config.theme.colors.textLight, marginBottom: 8, fontWeight: '600' },
  valueText: { fontSize: config.theme.font.size.xl, fontWeight: '800', color: config.theme.colors.text },
  status: { marginTop: 6, fontWeight: '600', color: config.theme.colors.text },
  ref: { marginTop: 6, color: config.theme.colors.textLight },
  body: { color: config.theme.colors.text, lineHeight: 20 },
  emptyText: { color: config.theme.colors.textLight },
  backBtn: { marginTop: 12, backgroundColor: config.theme.colors.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  backBtnText: { color: '#fff', fontWeight: '600' },
});

export default ReportValueDetailScreen;