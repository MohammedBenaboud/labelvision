import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ActivityItem } from '../services/health';

interface RouteParams {
  activity: ActivityItem;
}

interface Props {
  route: {
    params: RouteParams;
  };
}

const ActivityDetailScreen = ({ route }: Props) => {
  const { activity } = route.params;
  const [range, setRange] = useState<'Day' | 'Week' | 'Month' | 'Year'>('Day');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{activity.label} Details</Text>
      <View style={{ flexDirection: 'row', marginBottom: 16 }}>
        {['Day', 'Week', 'Month', 'Year'].map((r) => (
          <TouchableOpacity
            key={r}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 6,
              marginHorizontal: 4,
              borderRadius: 16,
              backgroundColor: range === r ? '#3498db' : '#eee',
            }}
            onPress={() => setRange(r as any)}
          >
            <Text style={{ color: range === r ? '#fff' : '#333', fontWeight: 'bold' }}>{r}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.value}>{activity.value} {activity.unit}</Text>
      <Text style={styles.goal}>Goal: {activity.goal || 'N/A'}</Text>
      <Text style={styles.progress}>Progress: {activity.progress}%</Text>
      <Text style={{ marginTop: 16, color: '#888' }}>Selected Range: {range}</Text>
      {/* Add more detailed info and charts here as needed */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 12 },
  value: { fontSize: 18, marginBottom: 8 },
  goal: { fontSize: 16, color: '#888', marginBottom: 8 },
  progress: { fontSize: 16, color: '#3498db' },
});

export default ActivityDetailScreen;
