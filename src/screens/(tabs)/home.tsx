import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
  TextInput,
  Modal,
  StatusBar,
  Platform,
} from 'react-native';
import { BannerAd, BannerAdSize, BANNER_ID, buildRequestOptions } from '../../services/ads';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useReportStore } from '../../hooks/useReportStore';
import { useLanguageStore } from '../../hooks/useLanguageStore';
import { useHealthStore } from '../../hooks/useHealthStore';
import config from '../../config/config';
import {
  getTodaysActivities,
  requestHealthPermissions,
  ActivityItem,
} from '../../services/health';
import {
  getUpcomingAppointments,
  createQuickAppointment,
  AppointmentItem,
} from '../../services/calendar';

const { width } = Dimensions.get('window');

type RootStackParamList = {
  ActivityDetail: { activity: ActivityItem };
  Profile: undefined;
  HealthDetails: undefined;
  AppointmentsCalendar: undefined;
  ReportsGrid: undefined;
};

const HomeScreen: React.FC = () => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showAddAppointment, setShowAddAppointment] = useState(false);
  const [newAppointment, setNewAppointment] = useState({
    title: '',
    doctor: '',
    date: '',
    time: '',
    details: '',
    extra: [] as { type: string; comment: string }[],
  });
  const [showMoreInfo, setShowMoreInfo] = useState(false);
  const { user } = useAuth();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { reports, fetchReports, getRecentReports } = useReportStore();
  const { translate } = useLanguageStore();
  const { getLatestMetricByType, calculateBMI } = useHealthStore();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [activityRange, setActivityRange] = useState<
    'Day' | 'Week' | 'Month' | 'Year'
  >('Day');
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [recentReportCards, setRecentReportCards] = useState<any[]>([]);

  const handleAddExtraInfo = () => {
    setNewAppointment((prev) => ({
      ...prev,
      extra: [...prev.extra, { type: '', comment: '' }],
    }));
  };

  const handleSaveAppointment = async () => {
    setAppointments((prev: any[]) => [
      ...prev,
      {
        id: Date.now(),
        title: newAppointment.title,
        doctor: newAppointment.doctor,
        date: newAppointment.date,
        time: newAppointment.time,
        type: newAppointment.extra.map((e) => e.type).join(', '),
        status: 'confirmed',
        location: '',
        avatar: '',
        details: newAppointment.details,
        extra: newAppointment.extra,
      },
    ]);
    setShowAddAppointment(false);
    setNewAppointment({
      title: '',
      doctor: '',
      date: '',
      time: '',
      details: '',
      extra: [],
    });
    setShowMoreInfo(false);
  };

  useEffect(() => {
    fetchReports();
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const navigateToProfile = () => {
    navigation.navigate('Profile' as never);
  };
  const navigateToHealthDetails = () => {
    navigation.navigate('HealthDetails' as never);
  };
  const navigateToAppointments = () => {
    navigation.navigate('AppointmentsCalendar' as never);
  };
  const navigateToReports = () => {
    navigation.navigate('ReportsGrid' as never);
  };

  const addAppointment = async () => {
    try {
      const eventId = await createQuickAppointment();
      if (eventId) {
        Alert.alert(
          'Appointment Added',
          'A new appointment was added to your calendar.'
        );
        const appts = await getUpcomingAppointments(2);
        setAppointments(appts);
      } else {
        Alert.alert(
          'Permission required',
          'Please allow calendar access to add appointments.'
        );
      }
    } catch (e) {
      console.warn('Add appointment error:', e);
      Alert.alert('Error', 'Could not add appointment.');
    }
  };

  useEffect(() => {
    (async () => {
      try {
        await requestHealthPermissions();
        const acts = await getTodaysActivities();
        setActivities(acts);
      } catch (e) {
        console.warn('Health permissions/data failed:', e);
      }
      try {
        const appts = await getUpcomingAppointments(2);
        setAppointments(appts);
      } catch (e) {
        console.warn('Calendar fetch failed:', e);
      }
    })();
  }, []);

  useEffect(() => {
    const mapped = mapRecentReports(getRecentReports ? getRecentReports(4) : []);
    setRecentReportCards(mapped);
  }, [reports]);

  const mapRecentReports = (rs: any[]) => {
    const statusToColor = (status: string) => {
      switch (status) {
        case 'normal':
          return '#4ECDC4';
        case 'attention':
          return '#FFD93D';
        case 'concern':
        case 'high':
          return '#FF6B6B';
        default:
          return '#4ECDC4';
      }
    };
    return rs.map((r) => {
      const d = new Date(r.date);
      const time = d.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      const relDate = formatRelative(d);
      const status = r.analysis?.overallStatus || 'normal';
      const color = statusToColor(status);
      const resultSummary =
        r.analysis?.summary || 'Tap to view details';
      return {
        id: r.id,
        type: r.analysis?.values?.[0]?.name || 'Lab Report',
        date: relDate,
        status:
          status === 'attention'
            ? 'warning'
            : status === 'concern'
            ? 'high'
            : status,
        color,
        results: resultSummary,
        time,
      };
    });
  };

  const formatRelative = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.round(diffMs / 60000);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffH = Math.round(diffMin / 60);
    if (diffH < 24) return `${diffH}h ago`;
    const diffD = Math.round(diffH / 24);
    return `${diffD} days ago`;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'normal':
        return 'checkmark-circle';
      case 'high':
        return 'warning';
      case 'warning':
        return 'alert-circle';
      default:
        return 'help-circle';
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        Platform.OS === 'android'
          ? { paddingTop: StatusBar.currentHeight }
          : {},
      ]}
    >
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 80 }}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={navigateToProfile}>
              <Image
                source={{
                  uri:
                    user?.photoUrl ||
                    'https://ui-avatars.com/api/?name=' +
                      encodeURIComponent(user?.name || 'User') +
                      '&background=4ECDC4&color=fff',
                }}
                style={styles.profileImage}
              />
            </TouchableOpacity>
            <View style={styles.headerText}>
              <Text style={styles.greeting}>{getGreeting()},</Text>
              <Text style={styles.userName}>{user?.name || 'User'}!</Text>
              <Text style={styles.dateText}>
                {currentTime.toDateString()}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[
              styles.notificationButton,
              {
                top: 20,
                right: 20,
                position: 'absolute',
                zIndex: 10,
              },
            ]}
            onPress={() => setNotificationsEnabled((prev) => !prev)}
          >
            <Ionicons
              name={
                notificationsEnabled
                  ? 'notifications'
                  : 'notifications-off-outline'
              }
              size={24}
              color={notificationsEnabled ? '#3498db' : '#333'}
            />
            {notificationsEnabled && (
              <View style={styles.notificationBadge} />
            )}
          </TouchableOpacity>
        </View>

        {/* HEALTH ACTIVITIES SECTION */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Activities</Text>
            <TouchableOpacity onPress={navigateToHealthDetails}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          {activities.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {activities.map((activity, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.activityCard}
                  onPress={() =>
                    navigation.navigate('ActivityDetail', { activity })
                  }
                >
                  <View style={styles.activityIcon}>
                    <Ionicons
                      name={
                        activity.type === 'steps'
                          ? 'walk'
                          : activity.type === 'distance'
                          ? 'location'
                          : activity.type === 'calories'
                          ? 'flame'
                          : 'fitness'
                      }
                      size={24}
                      color="#3498db"
                    />
                  </View>
                  <Text style={styles.activityValue}>{activity.value}</Text>
                  <Text style={styles.activityUnit}>{activity.unit}</Text>
                  <Text style={styles.activityType}>{activity.type}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="fitness-outline" size={48} color="#ccc" />
              <Text style={styles.emptyStateText}>No activities today</Text>
              <Text style={styles.emptyStateSubtext}>
                Start moving to see your health data here
              </Text>
            </View>
          )}
        </View>

        {/* APPOINTMENTS SECTION */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upcoming Appointments</Text>
            <TouchableOpacity onPress={navigateToAppointments}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          {appointments.length > 0 ? (
            <View>
              {appointments.slice(0, 2).map((appointment, index) => (
                <View key={index} style={styles.appointmentCard}>
                  <View style={styles.appointmentLeft}>
                    <View style={styles.appointmentIcon}>
                      <Ionicons name="medical" size={20} color="#3498db" />
                    </View>
                    <View style={styles.appointmentInfo}>
                      <Text style={styles.appointmentTitle}>
                        {appointment.title}
                      </Text>
                      <Text style={styles.appointmentDoctor}>
                        Dr. {appointment.doctor}
                      </Text>
                      <Text style={styles.appointmentTime}>
                        {appointment.date} at {appointment.time}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.appointmentStatus}>
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color:
                            appointment.status === 'confirmed'
                              ? '#4ECDC4'
                              : '#FFD93D',
                        },
                      ]}
                    >
                      {appointment.status}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={48} color="#ccc" />
              <Text style={styles.emptyStateText}>No upcoming appointments</Text>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => setShowAddAppointment(true)}
              >
                <Text style={styles.addButtonText}>Schedule Appointment</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* RECENT REPORTS SECTION */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Lab Reports</Text>
            <TouchableOpacity onPress={navigateToReports}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          {recentReportCards.length > 0 ? (
            <View>
              {recentReportCards.map((report, index) => (
                <View key={index} style={styles.reportCard}>
                  <View style={styles.reportLeft}>
                    <View
                      style={[
                        styles.reportStatusIcon,
                        { backgroundColor: report.color },
                      ]}
                    >
                      <Ionicons
                        name={getStatusIcon(report.status)}
                        size={16}
                        color="white"
                      />
                    </View>
                    <View style={styles.reportInfo}>
                      <Text style={styles.reportType}>{report.type}</Text>
                      <Text style={styles.reportResults}>{report.results}</Text>
                      <Text style={styles.reportTime}>
                        {report.date} • {report.time}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity style={styles.viewButton}>
                    <Text style={styles.viewButtonText}>View</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="document-text-outline" size={48} color="#ccc" />
              <Text style={styles.emptyStateText}>No recent reports</Text>
              <Text style={styles.emptyStateSubtext}>
                Upload your first lab report to get started
              </Text>
            </View>
          )}
        </View>

        {/* QUICK ACTIONS SECTION */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => navigation.navigate('Upload' as never)}
            >
              <View style={styles.quickActionIcon}>
                <Ionicons name="camera" size={24} color="#3498db" />
              </View>
              <Text style={styles.quickActionText}>Upload Report</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => setShowAddAppointment(true)}
            >
              <View style={styles.quickActionIcon}>
                <Ionicons name="calendar-outline" size={24} color="#4ECDC4" />
              </View>
              <Text style={styles.quickActionText}>Book Appointment</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={navigateToHealthDetails}
            >
              <View style={styles.quickActionIcon}>
                <Ionicons name="fitness" size={24} color="#FFD93D" />
              </View>
              <Text style={styles.quickActionText}>Health Metrics</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => navigation.navigate('Advice' as never)}
            >
              <View style={styles.quickActionIcon}>
                <Ionicons name="medical" size={24} color="#FF6B6B" />
              </View>
              <Text style={styles.quickActionText}>Get Advice</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ADD APPOINTMENT MODAL */}
        <Modal
          visible={showAddAppointment}
          animationType="slide"
          presentationStyle="pageSheet"
        >
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                onPress={() => setShowAddAppointment(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>New Appointment</Text>
              <TouchableOpacity onPress={handleSaveAppointment}>
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalContent}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Title</Text>
                <TextInput
                  style={styles.textInput}
                  value={newAppointment.title}
                  onChangeText={(text) =>
                    setNewAppointment((prev) => ({ ...prev, title: text }))
                  }
                  placeholder="Appointment title"
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Doctor</Text>
                <TextInput
                  style={styles.textInput}
                  value={newAppointment.doctor}
                  onChangeText={(text) =>
                    setNewAppointment((prev) => ({ ...prev, doctor: text }))
                  }
                  placeholder="Doctor name"
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Date</Text>
                <TextInput
                  style={styles.textInput}
                  value={newAppointment.date}
                  onChangeText={(text) =>
                    setNewAppointment((prev) => ({ ...prev, date: text }))
                  }
                  placeholder="YYYY-MM-DD"
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Time</Text>
                <TextInput
                  style={styles.textInput}
                  value={newAppointment.time}
                  onChangeText={(text) =>
                    setNewAppointment((prev) => ({ ...prev, time: text }))
                  }
                  placeholder="HH:MM"
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Details</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  value={newAppointment.details}
                  onChangeText={(text) =>
                    setNewAppointment((prev) => ({ ...prev, details: text }))
                  }
                  placeholder="Additional details"
                  multiline
                  numberOfLines={3}
                />
              </View>
            </ScrollView>
          </SafeAreaView>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFB',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFB',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#eee',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  headerText: {
    flexDirection: 'column',
  },
  greeting: {
    fontSize: 16,
    color: '#333',
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  dateText: {
    fontSize: 14,
    color: '#666',
  },
  notificationButton: {
    padding: 8,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#e74c3c',
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  seeAllText: {
    fontSize: 14,
    color: '#3498db',
    fontWeight: '500',
  },
  activityCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    alignItems: 'center',
    minWidth: 120,
  },
  activityIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  activityValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  activityUnit: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  activityType: {
    fontSize: 14,
    color: '#333',
    textTransform: 'capitalize',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
    fontWeight: '500',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
    textAlign: 'center',
  },
  appointmentCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  appointmentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  appointmentIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  appointmentInfo: {
    flex: 1,
  },
  appointmentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  appointmentDoctor: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  appointmentTime: {
    fontSize: 12,
    color: '#999',
  },
  appointmentStatus: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  addButton: {
    backgroundColor: '#3498db',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 12,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  reportCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  reportLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  reportStatusIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  reportInfo: {
    flex: 1,
  },
  reportType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  reportResults: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  reportTime: {
    fontSize: 12,
    color: '#999',
  },
  viewButton: {
    backgroundColor: '#3498db',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  viewButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionCard: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  quickActionText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  cancelText: {
    fontSize: 16,
    color: '#666',
  },
  saveText: {
    fontSize: 16,
    color: '#3498db',
    fontWeight: '500',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f8f9fa',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
});

export default HomeScreen;
