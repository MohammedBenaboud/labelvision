import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import config from '../config/config';
import { useReportStore, Report } from '../hooks/useReportStore';
import type { LabAnalysis, LabValue } from '../services/openai';

// Simple abbreviations map; extend as needed
const ABBREVIATIONS: Record<string, string> = {
  'white blood cells': 'WBC',
  'red blood cells': 'RBC',
  'hemoglobin': 'Hgb',
  'hematocrit': 'Hct',
  'platelets': 'PLT',
  'tsh': 'TSH',
  'free t4': 'FT4',
  'free t3': 'FT3',
  'total cholesterol': 'TC',
  'ldl cholesterol': 'LDL-C',
  'hdl cholesterol': 'HDL-C',
  'triglycerides': 'TG',
  'fasting glucose': 'FBG',
  'random glucose': 'RBG',
};

function getAbbrev(name: string) {
  const key = name?.toLowerCase().trim();
  return ABBREVIATIONS[key] || name?.split(' ').map(w => w[0]).join('').toUpperCase();
}

// Route params can pass either a reportId to load from store OR a direct report object
interface RouteParams {
  reportId?: string;
  report?: Partial<Report> & { analysis: LabAnalysis };
}

const ReportDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const params: RouteParams = route.params || {};
  const { getReportById } = useReportStore();

  const reportFromStore = params.reportId ? getReportById(params.reportId) : null;
  const report = (reportFromStore || params.report) as Report | (Partial<Report> & { analysis: LabAnalysis }) | null;

  if (!report) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.emptyText}>Report not found.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const analysis = report.analysis;
  const values: LabValue[] = analysis?.values || [];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerIconBtn}>
          <Ionicons name="arrow-back" size={24} color={config.theme.colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Report Details</Text>
        <View style={styles.headerIconBtn} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Photo */}
        {report.fileUri ? (
          <Image source={{ uri: report.fileUri }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder]}>
            <Ionicons name="image-outline" size={36} color={config.theme.colors.textLight} />
            <Text style={{ color: config.theme.colors.textLight, marginTop: 8 }}>No image available</Text>
          </View>
        )}

        {/* Date */}
        <View style={styles.dateCard}>
          <Ionicons name="calendar-outline" size={18} color={config.theme.colors.primary} />
          <Text style={styles.dateText}>{new Date(report.date || Date.now()).toLocaleString()}</Text>
        </View>

        {/* Summary */}
        {analysis?.summary ? (
          <View style={styles.summaryCard}>
            <Text style={styles.sectionTitle}>Summary</Text>
            <Text style={styles.summaryText}>{analysis.summary}</Text>
          </View>
        ) : null}

        {/* Values */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Results</Text>
          {values.length === 0 && (
            <Text style={styles.emptyText}>No structured values available.</Text>
          )}
          {values.map((v, idx) => (
            <View key={idx} style={styles.valueCard}>
              <View style={styles.valueHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.valueTitle}>{v.name}</Text>
                  <Text style={styles.valueAbbrev}>{getAbbrev(v.name)}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.valueNumber}>{v.value} {v.unit}</Text>
                  <Text style={[styles.statusBadge, 
                    v.status === 'normal' ? styles.statusNormal : v.status === 'high' ? styles.statusHigh : styles.statusLow
                  ]}>
                    {v.status.toUpperCase()}
                  </Text>
                </View>
              </View>
              {v.reference_range ? (
                <Text style={styles.reference}>Reference: {v.reference_range}</Text>
              ) : null}
              {v.interpretation ? (
                <Text style={styles.interpretation}>{v.interpretation}</Text>
              ) : null}

              <TouchableOpacity 
                style={styles.seeMoreBtn}
                onPress={() => navigation.navigate('ReportValueDetail' as never, { value: v, reportId: (report as any).id } as never)}
              >
                <Text style={styles.seeMoreText}>See more</Text>
                <Ionicons name="chevron-forward" size={18} color={config.theme.colors.primary} />
              </TouchableOpacity>
            </View>
          ))}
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
  headerTitle: { fontSize: config.theme.font.size.lg, fontWeight: 'bold', color: config.theme.colors.text },
  content: { flex: 1 },
  image: { height: 220, margin: 16, borderRadius: config.theme.radius.lg, backgroundColor: '#eee' },
  imagePlaceholder: { justifyContent: 'center', alignItems: 'center' },
  dateCard: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: config.theme.colors.backgroundLight, marginHorizontal: 16, padding: 12,
    borderRadius: config.theme.radius.lg,
  },
  dateText: { color: config.theme.colors.text, fontWeight: '600' },
  summaryCard: { backgroundColor: config.theme.colors.backgroundLight, margin: 16, padding: 16, borderRadius: config.theme.radius.lg },
  section: { paddingHorizontal: 16, marginTop: 8 },
  sectionTitle: { fontSize: config.theme.font.size.lg, fontWeight: 'bold', color: config.theme.colors.text, marginBottom: 12 },
  summaryText: { color: config.theme.colors.text, lineHeight: 20 },
  valueCard: { backgroundColor: config.theme.colors.backgroundLight, borderRadius: config.theme.radius.lg, padding: 16, marginBottom: 12 },
  valueHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  valueTitle: { fontSize: config.theme.font.size.md, fontWeight: 'bold', color: config.theme.colors.text },
  valueAbbrev: { color: config.theme.colors.textLight, marginTop: 2 },
  valueNumber: { fontWeight: '700', color: config.theme.colors.text },
  reference: { color: config.theme.colors.textLight, marginBottom: 8 },
  interpretation: { color: config.theme.colors.text, lineHeight: 20 },
  statusBadge: { marginTop: 4, fontSize: 12, fontWeight: '700' },
  statusNormal: { color: config.theme.colors.success },
  statusHigh: { color: config.theme.colors.error },
  statusLow: { color: config.theme.colors.warning },
  seeMoreBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  seeMoreText: { color: config.theme.colors.primary, fontWeight: '600' },
  emptyText: { color: config.theme.colors.textLight },
  backBtn: { marginTop: 12, backgroundColor: config.theme.colors.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  backBtnText: { color: '#fff', fontWeight: '600' },
});

export default ReportDetailScreen;