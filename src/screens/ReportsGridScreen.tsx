import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Modal,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as Sharing from 'expo-sharing';
import * as Clipboard from 'expo-clipboard';

const { width } = Dimensions.get('window');

const ReportsGridScreen: React.FC = () => {
  const navigation = useNavigation();
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showFilters, setShowFilters] = useState(true);

  const filters = ['All', 'Normal', 'Warning', 'High', 'Critical'];

  // Mock reports data with detailed information
  const reports = [
    {
      id: 1,
      type: 'Complete Blood Count',
      shortName: 'CBC',
      date: '2024-01-15',
      time: '14:30',
      status: 'normal',
      color: '#4ECDC4',
      doctor: 'Dr. Sarah Johnson',
      lab: 'Central Lab',
      results: {
        'White Blood Cells': { value: 7.2, unit: '10³/μL', range: '4.0-11.0', status: 'normal' },
        'Red Blood Cells': { value: 4.8, unit: '10⁶/μL', range: '4.2-5.8', status: 'normal' },
        'Hemoglobin': { value: 14.2, unit: 'g/dL', range: '12.0-16.0', status: 'normal' },
        'Platelets': { value: 285, unit: '10³/μL', range: '150-450', status: 'normal' },
      },
      summary: 'All blood cell counts within normal ranges. Good overall blood health.'
    },
    {
      id: 2,
      type: 'Cholesterol Panel',
      shortName: 'Lipids',
      date: '2024-01-14',
      time: '09:15',
      status: 'high',
      color: '#FF6B6B',
      doctor: 'Dr. Michael Chen',
      lab: 'Heart Center Lab',
      results: {
        'Total Cholesterol': { value: 245, unit: 'mg/dL', range: '<200', status: 'high' },
        'LDL Cholesterol': { value: 165, unit: 'mg/dL', range: '<100', status: 'high' },
        'HDL Cholesterol': { value: 42, unit: 'mg/dL', range: '>40', status: 'normal' },
        'Triglycerides': { value: 190, unit: 'mg/dL', range: '<150', status: 'warning' },
      },
      summary: 'Elevated cholesterol levels detected. Dietary changes and medication may be needed.'
    },
    {
      id: 3,
      type: 'Blood Glucose',
      shortName: 'Glucose',
      date: '2024-01-13',
      time: '11:45',
      status: 'warning',
      color: '#FFD93D',
      doctor: 'Dr. Emily Williams',
      lab: 'Endocrine Lab',
      results: {
        'Fasting Glucose': { value: 115, unit: 'mg/dL', range: '70-100', status: 'warning' },
        'HbA1c': { value: 6.2, unit: '%', range: '<5.7', status: 'warning' },
        'Random Glucose': { value: 140, unit: 'mg/dL', range: '<140', status: 'normal' },
      },
      summary: 'Blood sugar levels slightly elevated. Monitor diet and consider follow-up testing.'
    },
    {
      id: 4,
      type: 'Liver Function',
      shortName: 'LFT',
      date: '2024-01-12',
      time: '16:20',
      status: 'normal',
      color: '#4ECDC4',
      doctor: 'Dr. Robert Kim',
      lab: 'General Lab',
      results: {
        'ALT (SGPT)': { value: 28, unit: 'U/L', range: '7-35', status: 'normal' },
        'AST (SGOT)': { value: 24, unit: 'U/L', range: '8-35', status: 'normal' },
        'Bilirubin Total': { value: 0.8, unit: 'mg/dL', range: '0.3-1.2', status: 'normal' },
        'Alkaline Phosphatase': { value: 95, unit: 'U/L', range: '44-147', status: 'normal' },
      },
      summary: 'Liver enzymes within normal limits. Healthy liver function.'
    },
    {
      id: 5,
      type: 'Thyroid Function',
      shortName: 'TSH',
      date: '2024-01-11',
      time: '08:30',
      status: 'critical',
      color: '#E74C3C',
      doctor: 'Dr. Lisa Anderson',
      lab: 'Endocrine Lab',
      results: {
        'TSH': { value: 12.5, unit: 'mIU/L', range: '0.4-4.0', status: 'critical' },
        'Free T4': { value: 0.6, unit: 'ng/dL', range: '0.8-1.8', status: 'critical' },
        'Free T3': { value: 2.1, unit: 'pg/mL', range: '2.3-4.2', status: 'low' },
      },
      summary: 'Hypothyroidism detected. Immediate medical attention and treatment required.'
    },
    {
      id: 6,
      type: 'Kidney Function',
      shortName: 'Renal',
      date: '2024-01-10',
      time: '13:15',
      status: 'normal',
      color: '#4ECDC4',
      doctor: 'Dr. James Wilson',
      lab: 'Nephrology Lab',
      results: {
        'Creatinine': { value: 1.1, unit: 'mg/dL', range: '0.6-1.2', status: 'normal' },
        'BUN': { value: 18, unit: 'mg/dL', range: '7-25', status: 'normal' },
        'eGFR': { value: 85, unit: 'mL/min/1.73m²', range: '>60', status: 'normal' },
      },
      summary: 'Kidney function within normal parameters. Good renal health.'
    },
  ];

  const getFilteredReports = () => {
    if (selectedFilter === 'All') return reports;
    return reports.filter(report => 
      report.status.toLowerCase() === selectedFilter.toLowerCase()
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'normal': return 'checkmark-circle';
      case 'warning': return 'alert-circle';
      case 'high': return 'warning';
      case 'critical': return 'close-circle';
      default: return 'help-circle';
    }
  };

  const openReportDetails = (report: any) => {
    // Navigate to the dedicated ReportDetail screen with selected report
    // If your real data comes from useReportStore, pass reportId instead.
    navigation.navigate('ReportDetail' as never, { report } as never);
  };

  const renderReportCard = ({ item: report }: { item: any }) => (
    <TouchableOpacity 
      style={[styles.reportCard, { borderColor: report.color }]}
      onPress={() => openReportDetails(report)}
    >
      {/* Clock Design */}
      <View style={[styles.clockContainer, { backgroundColor: report.color + '15' }]}>
        <View style={[styles.clockFace, { borderColor: report.color }]}>
          <View style={[styles.clockHand, { backgroundColor: report.color }]} />
          <View style={[styles.clockHandMinute, { backgroundColor: report.color }]} />
          <Text style={[styles.clockTime, { color: report.color }]}>{report.time}</Text>
        </View>
        <Ionicons 
          name={getStatusIcon(report.status) as any} 
          size={24} 
          color={report.color} 
          style={styles.statusIconOverlay}
        />
      </View>
      
      <View style={styles.reportInfo}>
        <Text style={styles.reportType}>{report.shortName}</Text>
        <Text style={styles.reportFullName}>{report.type}</Text>
        <Text style={styles.reportDate}>{new Date(report.date).toLocaleDateString()}</Text>
        <Text style={styles.doctorName}>{report.doctor}</Text>
      </View>

      {/* Status Badge */}
      <View style={[styles.statusBadge, { backgroundColor: report.color }]}>
        <Text style={styles.statusText}>{report.status.toUpperCase()}</Text>
      </View>

      {/* Quick Action */}
      <TouchableOpacity style={styles.shareButton}>
        <Ionicons name="share-outline" size={16} color="#666" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Reports</Text>
        <TouchableOpacity onPress={() => setShowFilters(prev => !prev)}>
          <Ionicons name="filter-outline" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      {showFilters && (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.filtersContainer}
        >
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter}
              onPress={() => setSelectedFilter(filter)}
              style={[
                styles.filterButton,
                selectedFilter === filter && styles.activeFilterButton,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedFilter === filter && styles.activeFilterText,
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{getFilteredReports().length}</Text>
          <Text style={styles.statLabel}>Total Reports</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: '#4ECDC4' }]}>
            {getFilteredReports().filter(r => r.status === 'normal').length}
          </Text>
          <Text style={styles.statLabel}>Normal</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: '#FF6B6B' }]}>
            {getFilteredReports().filter(r => r.status === 'high' || r.status === 'critical').length}
          </Text>
          <Text style={styles.statLabel}>Needs Attention</Text>
        </View>
      </View>

      {/* Reports Grid */}
      <FlatList
        data={getFilteredReports()}
        renderItem={renderReportCard}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={{
          paddingBottom: 120,
          paddingHorizontal: 8,
          minHeight: 200,
        }}
        ListEmptyComponent={<Text style={styles.emptyText}>No reports found.</Text>}
        style={{ flexGrow: 1 }}
      />

      {/* Report Detail Modal */}
      <Modal visible={showDetailModal} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowDetailModal(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Report Details</Text>
            <TouchableOpacity>
              <Ionicons name="download-outline" size={24} color="#4ECDC4" />
            </TouchableOpacity>
          </View>

          {selectedReport && (
            <ScrollView style={styles.modalContent}>
              {/* Report Header */}
              <View style={styles.reportHeader}>
                <View style={[styles.reportIcon, { backgroundColor: selectedReport.color + '20' }]}>
                  <Ionicons 
                    name={getStatusIcon(selectedReport.status) as any} 
                    size={32} 
                    color={selectedReport.color} 
                  />
                </View>
                <View style={styles.reportHeaderInfo}>
                  <Text style={styles.reportTitle}>{selectedReport.type}</Text>
                  <Text style={styles.reportMetaInfo}>
                    {new Date(selectedReport.date).toLocaleDateString()} at {selectedReport.time}
                  </Text>
                  <Text style={styles.reportMetaInfo}>
                    {selectedReport.doctor} • {selectedReport.lab}
                  </Text>
                </View>
                <View style={[styles.statusBadgeLarge, { backgroundColor: selectedReport.color }]}>
                  <Text style={styles.statusTextLarge}>{selectedReport.status.toUpperCase()}</Text>
                </View>
              </View>

              {/* Summary */}
              <View style={styles.summarySection}>
                <Text style={styles.sectionTitle}>Summary</Text>
                <Text style={styles.summaryText}>{selectedReport.summary}</Text>
              </View>

              {/* Results */}
              <View style={styles.resultsSection}>
                <Text style={styles.sectionTitle}>Test Results</Text>
                {Object.entries(selectedReport.results).map(([test, data]: [string, any]) => (
                  <View key={test} style={styles.resultItem}>
                    <View style={styles.resultHeader}>
                      <Text style={styles.testName}>{test}</Text>
                      <View style={styles.resultValue}>
                        <Text style={[
                          styles.valueText,
                          { color: data.status === 'normal' ? '#4ECDC4' : 
                                  data.status === 'warning' ? '#FFD93D' : '#FF6B6B' }
                        ]}>
                          {data.value} {data.unit}
                        </Text>
                        <Ionicons 
                          name={getStatusIcon(data.status) as any} 
                          size={16} 
                          color={data.status === 'normal' ? '#4ECDC4' : 
                                data.status === 'warning' ? '#FFD93D' : '#FF6B6B'} 
                        />
                      </View>
                    </View>
                    <Text style={styles.referenceRange}>
                      Reference Range: {data.range}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Actions */}
              <View style={styles.actionsSection}>
                {/* Share Report */}
                <TouchableOpacity style={styles.actionButton} onPress={async () => {
                  const shareContent = `Lab Report: ${selectedReport.type}\nDate: ${selectedReport.date} ${selectedReport.time}\nDoctor: ${selectedReport.doctor}\nSummary: ${selectedReport.summary}`;
                  if (navigator.share) {
                    navigator.share({ title: 'Lab Report', text: shareContent });
                  } else {
                    await Clipboard.setStringAsync(shareContent);
                    alert('Report copied to clipboard!');
                  }
                }}>
                  <Ionicons name="share-outline" size={20} color="#4ECDC4" />
                  <Text style={styles.actionText}>Share Report</Text>
                </TouchableOpacity>
                {/* Add Doctor */}
                <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('DoctorSelection' as never, { reportId: selectedReport.id } as never)}>
                  <Ionicons name="person-add-outline" size={20} color="#4ECDC4" />
                  <Text style={styles.actionText}>Add Doctor</Text>
                </TouchableOpacity>
                {/* AI Chatbot */}
                <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('AIChatbot' as never, { reportId: selectedReport.id } as never)}>
                  <Ionicons name="chatbubble-ellipses-outline" size={20} color="#4ECDC4" />
                  <Text style={styles.actionText}>Ask AI</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  filtersContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  activeFilterButton: {
    backgroundColor: '#4ECDC4',
    borderColor: '#4ECDC4',
  },
  filterText: {
    color: '#666',
    fontWeight: '600',
  },
  activeFilterText: {
    color: '#fff',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  gridContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  row: {
    justifyContent: 'space-between',
  },
  reportCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    width: (width - 60) / 2,
    marginBottom: 15,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    position: 'relative',
  },
  clockContainer: {
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 12,
    borderRadius: 12,
    position: 'relative',
  },
  clockFace: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    position: 'relative',
  },
  clockHand: {
    position: 'absolute',
    width: 2,
    height: 20,
    top: 8,
    left: 29,
    borderRadius: 1,
  },
  clockHandMinute: {
    position: 'absolute',
    width: 1,
    height: 25,
    top: 5,
    left: 29.5,
    borderRadius: 0.5,
    transform: [{ rotate: '90deg' }],
  },
  clockTime: {
    fontSize: 8,
    fontWeight: 'bold',
    marginTop: 8,
  },
  statusIconOverlay: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 2,
  },
  reportInfo: {
    marginBottom: 12,
  },
  reportType: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  reportFullName: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  reportDate: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  doctorName: {
    fontSize: 11,
    color: '#4ECDC4',
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  statusText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  shareButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 4,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F8FAFB',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  reportIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  reportHeaderInfo: {
    flex: 1,
  },
  reportTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  reportMetaInfo: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  statusBadgeLarge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusTextLarge: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  summarySection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  summaryText: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  resultsSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  resultItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  testName: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  resultValue: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  valueText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
  referenceRange: {
    fontSize: 14,
    color: '#888',
  },
  actionsSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 40,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  actionText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 15,
    fontWeight: '600',
  },
  emptyText: {
    flex: 1,
    textAlign: 'center',
    color: '#888',
    fontSize: 16,
    marginTop: 50,
  },
});

export default ReportsGridScreen;