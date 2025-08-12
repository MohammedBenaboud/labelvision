import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useLanguageStore } from '../hooks/useLanguageStore';
import { useReportStore } from '../hooks/useReportStore';
import { ValueCard } from '../components/ValueCard';
import { StatusBadge } from '../components/StatusBadge';
import config from '../config/config';

interface RouteParams {
  reportId?: string;
}

const AnalysisScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { translate } = useLanguageStore();
  const { reports, getReportById } = useReportStore();
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const { reportId } = route.params as RouteParams || {};

  useEffect(() => {
    loadReport();
  }, [reportId]);

  const loadReport = async () => {
    try {
      setLoading(true);
      let targetReport;

      if (reportId) {
        targetReport = await getReportById(reportId);
      } else {
        // Get the latest report if no ID is provided
        targetReport = reports.length > 0 ? reports[0] : null;
      }

      setReport(targetReport);
    } catch (error) {
      console.error('Error loading report:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={config.theme.colors.primary} />
        <Text style={styles.loadingText}>Loading analysis...</Text>
      </View>
    );
  }

  if (!report) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Ionicons name="document-outline" size={64} color={config.theme.colors.textLight} />
        <Text style={styles.emptyTitle}>No Analysis Available</Text>
        <Text style={styles.emptySubtitle}>
          The requested analysis could not be found.
        </Text>
        <TouchableOpacity 
          style={styles.goBackButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.goBackButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const analysis = report.analysis;
  const values = analysis?.values || [];

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'high':
        return config.theme.colors.error;
      case 'low':
        return config.theme.colors.warning;
      case 'normal':
        return config.theme.colors.success;
      default:
        return config.theme.colors.textLight;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'high':
        return 'trending-up';
      case 'low':
        return 'trending-down';
      case 'normal':
        return 'checkmark-circle';
      default:
        return 'help-circle';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={config.theme.colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detailed Analysis</Text>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate('Results' as never)}
        >
          <Ionicons name="document-text" size={24} color={config.theme.colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Report Info */}
        <View style={styles.infoCard}>
          <Text style={styles.reportDate}>
            {new Date(report.date).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
          <Text style={styles.reportType}>Medical Lab Report Analysis</Text>
        </View>

        {/* Overall Status */}
        {analysis?.overallStatus && (
          <View style={styles.statusSection}>
            <Text style={styles.sectionTitle}>Overall Status</Text>
            <View style={styles.statusCard}>
              <View style={styles.statusIndicator}>
                <View 
                  style={[
                    styles.statusDot, 
                    { backgroundColor: getStatusColor(analysis.overallStatus) }
                  ]} 
                />
                <Text style={styles.statusText}>
                  {analysis.overallStatus.charAt(0).toUpperCase() + analysis.overallStatus.slice(1)}
                </Text>
              </View>
              {analysis.summary && (
                <Text style={styles.statusDescription}>{analysis.summary}</Text>
              )}
            </View>
          </View>
        )}

        {/* Lab Values Analysis */}
        {values.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Lab Values ({values.length})</Text>
            
            {/* Summary Stats */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {values.filter((v: any) => v.status === 'normal').length}
                </Text>
                <Text style={styles.statLabel}>Normal</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: config.theme.colors.warning }]}>
                  {values.filter((v: any) => v.status === 'low').length}
                </Text>
                <Text style={styles.statLabel}>Low</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: config.theme.colors.error }]}>
                  {values.filter((v: any) => v.status === 'high').length}
                </Text>
                <Text style={styles.statLabel}>High</Text>
              </View>
            </View>

            {/* Individual Values */}
            {values.map((value: any, index: number) => (
              <View key={index} style={styles.valueCard}>
                <View style={styles.valueHeader}>
                  <View style={styles.valueInfo}>
                    <Text style={styles.valueName}>{value.name}</Text>
                    <Text style={styles.valueRange}>
                      Normal: {value.reference_range}
                    </Text>
                  </View>
                  <View style={styles.valueResult}>
                    <Text style={styles.valueNumber}>
                      {value.value} {value.unit}
                    </Text>
                    <View style={[styles.valueStatus, { backgroundColor: getStatusColor(value.status) }]}>
                      <Ionicons 
                        name={getStatusIcon(value.status) as any} 
                        size={16} 
                        color="white" 
                      />
                      <Text style={styles.valueStatusText}>
                        {value.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                </View>
                
                {value.interpretation && (
                  <View style={styles.valueInterpretation}>
                    <Ionicons name="information-circle" size={16} color={config.theme.colors.primary} />
                    <Text style={styles.interpretationText}>
                      {value.interpretation}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* AI Recommendations */}
        {analysis?.recommendations && analysis.recommendations.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>AI Recommendations</Text>
            <View style={styles.recommendationsContainer}>
              {analysis.recommendations.map((recommendation: string, index: number) => (
                <View key={index} style={styles.recommendationCard}>
                  <View style={styles.recommendationIcon}>
                    <Ionicons name="lightbulb" size={20} color={config.theme.colors.warning} />
                  </View>
                  <Text style={styles.recommendationText}>{recommendation}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Risk Factors */}
        {analysis?.riskFactors && analysis.riskFactors.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Risk Factors</Text>
            <View style={styles.riskFactorsContainer}>
              {analysis.riskFactors.map((riskFactor: string, index: number) => (
                <View key={index} style={styles.riskFactorCard}>
                  <View style={styles.riskFactorIcon}>
                    <Ionicons name="warning" size={20} color={config.theme.colors.error} />
                  </View>
                  <Text style={styles.riskFactorText}>{riskFactor}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Next Steps */}
        <View style={styles.nextStepsSection}>
          <Text style={styles.sectionTitle}>Next Steps</Text>
          <View style={styles.nextStepsCard}>
            <View style={styles.nextStepItem}>
              <Ionicons name="calendar" size={20} color={config.theme.colors.primary} />
              <Text style={styles.nextStepText}>
                Schedule a follow-up with your healthcare provider
              </Text>
            </View>
            <View style={styles.nextStepItem}>
              <Ionicons name="fitness" size={20} color={config.theme.colors.success} />
              <Text style={styles.nextStepText}>
                Consider lifestyle modifications based on recommendations
              </Text>
            </View>
            <View style={styles.nextStepItem}>
              <Ionicons name="repeat" size={20} color={config.theme.colors.warning} />
              <Text style={styles.nextStepText}>
                Monitor trends with regular testing
              </Text>
            </View>
          </View>
        </View>

        {/* Medical Disclaimer */}
        <View style={styles.disclaimerCard}>
          <Ionicons name="medical" size={24} color={config.theme.colors.error} />
          <Text style={styles.disclaimerTitle}>Important Medical Notice</Text>
          <Text style={styles.disclaimerText}>
            This AI analysis is for educational purposes only. Always consult your healthcare provider 
            for medical advice, diagnosis, or treatment. Do not use this analysis to replace professional 
            medical consultation.
          </Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: config.theme.colors.background,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  },
  headerTitle: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    flex: 1,
    textAlign: 'center',
  },
  actionButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  loadingText: {
    fontSize: config.theme.font.size.md,
    color: config.theme.colors.textLight,
    marginTop: 10,
  },
  infoCard: {
    backgroundColor: config.theme.colors.backgroundLight,
    margin: 20,
    padding: 20,
    borderRadius: config.theme.radius.lg,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  reportDate: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginBottom: 5,
  },
  reportType: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
  },
  statusSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginBottom: 15,
  },
  statusCard: {
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  statusText: {
    fontSize: config.theme.font.size.md,
    fontWeight: 'bold',
    color: config.theme.colors.text,
  },
  statusDescription: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: config.theme.font.size.xl,
    fontWeight: 'bold',
    color: config.theme.colors.success,
    marginBottom: 5,
  },
  statLabel: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
  },
  valueCard: {
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  valueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  valueInfo: {
    flex: 1,
  },
  valueName: {
    fontSize: config.theme.font.size.md,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginBottom: 4,
  },
  valueRange: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.textLight,
  },
  valueResult: {
    alignItems: 'flex-end',
  },
  valueNumber: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginBottom: 8,
  },
  valueStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: config.theme.radius.sm,
  },
  valueStatusText: {
    fontSize: config.theme.font.size.xs,
    fontWeight: 'bold',
    color: 'white',
    marginLeft: 4,
  },
  valueInterpretation: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: config.theme.colors.background,
    padding: 15,
    borderRadius: config.theme.radius.md,
  },
  interpretationText: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.text,
    marginLeft: 8,
    flex: 1,
    lineHeight: 20,
  },
  recommendationsContainer: {
    gap: 15,
  },
  recommendationCard: {
    flexDirection: 'row',
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  recommendationIcon: {
    marginRight: 15,
    marginTop: 2,
  },
  recommendationText: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.text,
    flex: 1,
    lineHeight: 20,
  },
  riskFactorsContainer: {
    gap: 15,
  },
  riskFactorCard: {
    flexDirection: 'row',
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: config.theme.colors.error,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  riskFactorIcon: {
    marginRight: 15,
    marginTop: 2,
  },
  riskFactorText: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.text,
    flex: 1,
    lineHeight: 20,
  },
  nextStepsSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  nextStepsCard: {
    backgroundColor: config.theme.colors.backgroundLight,
    borderRadius: config.theme.radius.lg,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  nextStepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  nextStepText: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.text,
    marginLeft: 15,
    flex: 1,
    lineHeight: 20,
  },
  disclaimerCard: {
    backgroundColor: 'rgba(231, 76, 60, 0.1)',
    borderRadius: config.theme.radius.lg,
    padding: 20,
    marginHorizontal: 20,
    borderWidth: 1,
    borderColor: config.theme.colors.error,
  },
  disclaimerTitle: {
    fontSize: config.theme.font.size.md,
    fontWeight: 'bold',
    color: config.theme.colors.error,
    marginLeft: 10,
    marginBottom: 10,
  },
  disclaimerText: {
    fontSize: config.theme.font.size.sm,
    color: config.theme.colors.text,
    lineHeight: 20,
  },
  emptyTitle: {
    fontSize: config.theme.font.size.lg,
    fontWeight: 'bold',
    color: config.theme.colors.text,
    marginTop: 20,
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: config.theme.font.size.md,
    color: config.theme.colors.textLight,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
  },
  goBackButton: {
    backgroundColor: config.theme.colors.primary,
    borderRadius: config.theme.radius.lg,
    paddingVertical: 15,
    paddingHorizontal: 30,
  },
  goBackButtonText: {
    color: 'white',
    fontSize: config.theme.font.size.md,
    fontWeight: 'bold',
  },
});

export default AnalysisScreen;