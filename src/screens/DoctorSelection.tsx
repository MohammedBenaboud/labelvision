import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const DoctorSelection: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Doctor Selection (Placeholder)</Text>
      <Text style={styles.subtitle}>This is where you will select or add a doctor for the report.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 12 },
  subtitle: { fontSize: 16, color: '#888' },
});

export default DoctorSelection;
