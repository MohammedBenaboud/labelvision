import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const AppointmentsScreen: React.FC = () => {
  const navigation = useNavigation();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAddModal, setShowAddModal] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Mock appointments data
  const appointments = [
    {
      id: 1,
      date: new Date(),
      time: '14:30',
      doctor: 'Dr. Sarah Johnson',
      specialty: 'Cardiologist',
      type: 'Regular Check-up',
      location: 'Heart Center, Floor 3',
      status: 'confirmed',
      notes: 'Bring previous ECG reports',
      avatar: 'https://ui-avatars.com/api/?name=Sarah+Johnson&background=4ECDC4&color=fff'
    },
    {
      id: 2,
      date: new Date(Date.now() + 24 * 60 * 60 * 1000),
      time: '10:15',
      doctor: 'Dr. Michael Chen',
      specialty: 'General Physician',
      type: 'Blood Test Results',
      location: 'Lab Building, Room 205',
      status: 'pending',
      notes: 'Fasting required',
      avatar: 'https://ui-avatars.com/api/?name=Michael+Chen&background=45B7D1&color=fff'
    },
    {
      id: 3,
      date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      time: '16:00',
      doctor: 'Dr. Emily Williams',
      specialty: 'Dermatologist',
      type: 'Skin Consultation',
      location: 'Dermatology Wing, Room 102',
      status: 'confirmed',
      notes: 'Bring list of current medications',
      avatar: 'https://ui-avatars.com/api/?name=Emily+Williams&background=96CEB4&color=fff'
    },
  ];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const firstDayOfWeek = firstDay.getDay();
    
    const days = [];
    
    // Add empty cells for days before the first day of month
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let day = 1; day <= lastDay.getDate(); day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const hasAppointmentOnDate = (date: Date) => {
    if (!date) return false;
    return appointments.some(apt => 
      apt.date.toDateString() === date.toDateString()
    );
  };

  const getAppointmentsForDate = (date: Date) => {
    return appointments.filter(apt => 
      apt.date.toDateString() === date.toDateString()
    );
  };

  const addAppointment = () => {
    Alert.alert(
      'Add Appointment',
      'This will integrate with your calendar app',
      [
        { 
          text: 'Phone Calendar', 
          onPress: () => Alert.alert('Opening Calendar', 'Integration with phone calendar') 
        },
        { 
          text: 'Manual Entry', 
          onPress: () => setShowAddModal(true) 
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const previousMonth = () => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() - 1);
    setCurrentMonth(newDate);
  };

  const nextMonth = () => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + 1);
    setCurrentMonth(newDate);
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Appointments</Text>
        <TouchableOpacity onPress={addAppointment}>
          <Ionicons name="add" size={24} color="#4ECDC4" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Calendar */}
        <View style={styles.calendar}>
          {/* Month Header */}
          <View style={styles.monthHeader}>
            <TouchableOpacity onPress={previousMonth}>
              <Ionicons name="chevron-back" size={24} color="#4ECDC4" />
            </TouchableOpacity>
            <Text style={styles.monthTitle}>
              {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </Text>
            <TouchableOpacity onPress={nextMonth}>
              <Ionicons name="chevron-forward" size={24} color="#4ECDC4" />
            </TouchableOpacity>
          </View>

          {/* Day Names */}
          <View style={styles.dayNamesRow}>
            {dayNames.map((day) => (
              <Text key={day} style={styles.dayName}>{day}</Text>
            ))}
          </View>

          {/* Calendar Grid */}
          <View style={styles.calendarGrid}>
            {getDaysInMonth(currentMonth).map((date, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dayCell,
                  !date && styles.emptyDay,
                  date && selectedDate.toDateString() === date.toDateString() && styles.selectedDay,
                  date && hasAppointmentOnDate(date) && styles.appointmentDay,
                ]}
                onPress={() => date && setSelectedDate(date)}
                disabled={!date}
              >
                {date && (
                  <>
                    <Text style={[
                      styles.dayText,
                      selectedDate.toDateString() === date.toDateString() && styles.selectedDayText,
                    ]}>
                      {date.getDate()}
                    </Text>
                    {hasAppointmentOnDate(date) && (
                      <View style={styles.appointmentDot} />
                    )}
                  </>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Selected Date Appointments */}
        <View style={styles.appointmentsSection}>
          <Text style={styles.sectionTitle}>
            Appointments for {selectedDate.toLocaleDateString()}
          </Text>
          
          {getAppointmentsForDate(selectedDate).length === 0 ? (
            <View style={styles.noAppointments}>
              <Ionicons name="calendar-outline" size={48} color="#ccc" />
              <Text style={styles.noAppointmentsText}>No appointments scheduled</Text>
              <TouchableOpacity onPress={addAppointment} style={styles.addAppointmentButton}>
                <Text style={styles.addAppointmentText}>Schedule an appointment</Text>
              </TouchableOpacity>
            </View>
          ) : (
            getAppointmentsForDate(selectedDate).map((appointment) => (
              <TouchableOpacity key={appointment.id} style={styles.appointmentCard}>
                <View style={styles.appointmentTime}>
                  <Text style={styles.timeText}>{appointment.time}</Text>
                  <View style={[
                    styles.statusIndicator,
                    { backgroundColor: appointment.status === 'confirmed' ? '#4ECDC4' : '#FFD93D' }
                  ]} />
                </View>
                
                <View style={styles.appointmentDetails}>
                  <Text style={styles.doctorName}>{appointment.doctor}</Text>
                  <Text style={styles.specialty}>{appointment.specialty}</Text>
                  <Text style={styles.appointmentType}>{appointment.type}</Text>
                  <View style={styles.locationRow}>
                    <Ionicons name="location-outline" size={14} color="#666" />
                    <Text style={styles.location}>{appointment.location}</Text>
                  </View>
                  {appointment.notes && (
                    <View style={styles.notesRow}>
                      <Ionicons name="clipboard-outline" size={14} color="#666" />
                      <Text style={styles.notes}>{appointment.notes}</Text>
                    </View>
                  )}
                </View>

                <View style={styles.appointmentActions}>
                  <TouchableOpacity style={styles.actionButton}>
                    <Ionicons name="call-outline" size={20} color="#4ECDC4" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionButton}>
                    <Ionicons name="chatbubble-outline" size={20} color="#4ECDC4" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionButton}>
                    <Ionicons name="ellipsis-horizontal" size={20} color="#666" />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* All Upcoming Appointments */}
        <View style={styles.appointmentsSection}>
          <Text style={styles.sectionTitle}>All Upcoming Appointments</Text>
          
          {appointments
            .filter(apt => apt.date >= new Date())
            .sort((a, b) => a.date.getTime() - b.date.getTime())
            .map((appointment) => (
              <TouchableOpacity key={appointment.id} style={styles.upcomingAppointmentCard}>
                <View style={styles.appointmentLeft}>
                  <Text style={styles.upcomingDate}>
                    {appointment.date.toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </Text>
                  <Text style={styles.upcomingTime}>{appointment.time}</Text>
                </View>
                
                <View style={styles.appointmentInfo}>
                  <Text style={styles.doctorName}>{appointment.doctor}</Text>
                  <Text style={styles.specialty}>{appointment.specialty}</Text>
                  <Text style={styles.appointmentType}>{appointment.type}</Text>
                </View>
                
                <View style={[
                  styles.statusBadge,
                  { backgroundColor: appointment.status === 'confirmed' ? '#4ECDC4' : '#FFD93D' }
                ]}>
                  <Text style={styles.statusText}>{appointment.status.toUpperCase()}</Text>
                </View>
              </TouchableOpacity>
            ))}
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>

      {/* Add Appointment Modal */}
      <Modal visible={showAddModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>New Appointment</Text>
            <TextInput placeholder="Doctor Name" style={styles.input} />
            <TextInput placeholder="Specialty" style={styles.input} />
            <TextInput placeholder="Appointment Type" style={styles.input} />
            <TextInput placeholder="Date & Time" style={styles.input} />
            <TextInput placeholder="Location" style={styles.input} />
            <TextInput 
              placeholder="Notes" 
              style={[styles.input, styles.notesInput]} 
              multiline
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                onPress={() => setShowAddModal(false)}
                style={[styles.modalButton, styles.cancelButton]}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => {
                  setShowAddModal(false);
                  Alert.alert('Success', 'Appointment scheduled successfully!');
                }}
                style={[styles.modalButton, styles.saveButton]}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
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
  calendar: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  dayNamesRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  dayName: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
    textAlign: 'center',
    width: (width - 80) / 7,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: (width - 80) / 7,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  emptyDay: {
    opacity: 0,
  },
  selectedDay: {
    backgroundColor: '#4ECDC4',
    borderRadius: 20,
  },
  appointmentDay: {
    backgroundColor: '#FFD93D20',
    borderRadius: 20,
  },
  dayText: {
    fontSize: 16,
    color: '#333',
  },
  selectedDayText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  appointmentDot: {
    position: 'absolute',
    bottom: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4ECDC4',
  },
  appointmentsSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  noAppointments: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: '#fff',
    borderRadius: 16,
  },
  noAppointmentsText: {
    fontSize: 16,
    color: '#666',
    marginTop: 10,
    marginBottom: 20,
  },
  addAppointmentButton: {
    backgroundColor: '#4ECDC4',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  addAppointmentText: {
    color: '#fff',
    fontWeight: '600',
  },
  appointmentCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  appointmentTime: {
    alignItems: 'center',
    marginRight: 15,
    minWidth: 60,
  },
  timeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4ECDC4',
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 4,
  },
  appointmentDetails: {
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  specialty: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  appointmentType: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  location: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  notesRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  notes: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
    flex: 1,
  },
  appointmentActions: {
    flexDirection: 'column',
    justifyContent: 'space-around',
  },
  actionButton: {
    padding: 8,
  },
  upcomingAppointmentCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  appointmentLeft: {
    alignItems: 'center',
    marginRight: 15,
    minWidth: 50,
  },
  upcomingDate: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  upcomingTime: {
    fontSize: 12,
    color: '#4ECDC4',
    marginTop: 2,
  },
  appointmentInfo: {
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: '#F9FAFB',
  },
  notesInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 0.48,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  saveButton: {
    backgroundColor: '#4ECDC4',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default AppointmentsScreen;