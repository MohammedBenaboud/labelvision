import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';

const { width } = Dimensions.get('window');

const HealthDetailsScreen: React.FC = () => {
  const navigation = useNavigation();
  const [selectedPeriod, setSelectedPeriod] = useState('Week');

  const periods = ['Day', 'Week', 'Month', 'Year'];

  // Mock Apple Health data with charts
  const healthCategories = [
    {
      name: 'Activity',
      icon: 'walk',
      color: '#FF6B6B',
      data: {
        steps: { current: 8547, goal: 10000, unit: 'steps' },
        distance: { current: 6.2, goal: 8.0, unit: 'km' },
        floors: { current: 12, goal: 15, unit: 'floors' },
      }
    },
    {
      name: 'Heart',
      icon: 'heart',
      color: '#4ECDC4',
      data: {
        heartRate: { current: 72, range: '60-85', unit: 'BPM' },
        hrVariability: { current: 38, range: '20-50', unit: 'ms' },
        restingHR: { current: 65, range: '60-70', unit: 'BPM' },
      }
    },
    {
      name: 'Body',
      icon: 'body',
      color: '#45B7D1',
      data: {
        weight: { current: 68.5, change: -0.3, unit: 'kg' },
        bmi: { current: 22.4, status: 'Normal', unit: '' },
        bodyFat: { current: 18.2, change: -0.1, unit: '%' },
      }
    },
    {
      name: 'Sleep',
      icon: 'moon',
      color: '#96CEB4',
      data: {
        sleep: { current: 7.5, goal: 8.0, unit: 'hours' },
        deepSleep: { current: 1.2, percentage: 16, unit: 'hours' },
        remSleep: { current: 1.8, percentage: 24, unit: 'hours' },
      }
    },
  ];

  // Chart data
  const stepsChartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        data: [6200, 8500, 7800, 9200, 8547, 7300, 8900],
        color: (opacity = 1) => `rgba(255, 107, 107, ${opacity})`,
        strokeWidth: 3,
      },
    ],
  };

  const heartRateData = {
    labels: ['6AM', '9AM', '12PM', '3PM', '6PM', '9PM'],
    datasets: [
      {
        data: [65, 68, 75, 78, 72, 70],
        color: (opacity = 1) => `rgba(78, 205, 196, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  const sleepPieData = [
    { name: 'Deep', population: 16, color: '#4ECDC4', legendFontColor: '#333' },
    { name: 'REM', population: 24, color: '#45B7D1', legendFontColor: '#333' },
    { name: 'Light', population: 60, color: '#96CEB4', legendFontColor: '#333' },
  ];

  const chartConfig = {
    backgroundColor: '#fff',
    backgroundGradientFrom: '#fff',
    backgroundGradientTo: '#fff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity * 0.6})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity * 0.8})`,
    style: { borderRadius: 16 },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#ffa726',
    },
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Health Details</Text>
        <TouchableOpacity>
          <Ionicons name="share-outline" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      {/* Period Selector */}
      <View style={styles.periodSelector}>
        {periods.map((period) => (
          <TouchableOpacity
            key={period}
            onPress={() => setSelectedPeriod(period)}
            style={[
              styles.periodButton,
              selectedPeriod === period && styles.activePeriodButton,
            ]}
          >
            <Text
              style={[
                styles.periodText,
                selectedPeriod === period && styles.activePeriodText,
              ]}
            >
              {period}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Steps Chart */}
        <View style={styles.chartSection}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Steps</Text>
            <Text style={styles.chartValue}>8,547 steps</Text>
          </View>
          <LineChart
            data={stepsChartData}
            width={width - 40}
            height={200}
            chartConfig={chartConfig}
            style={styles.chart}
          />
        </View>

        {/* Heart Rate Chart */}
        <View style={styles.chartSection}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Heart Rate</Text>
            <Text style={styles.chartValue}>72 BPM avg</Text>
          </View>
          <LineChart
            data={heartRateData}
            width={width - 40}
            height={200}
            chartConfig={chartConfig}
            style={styles.chart}
          />
        </View>

        {/* Sleep Chart */}
        <View style={styles.chartSection}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Sleep Analysis</Text>
            <Text style={styles.chartValue}>7h 23m</Text>
          </View>
          <PieChart
            data={sleepPieData}
            width={width - 40}
            height={200}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            style={styles.chart}
          />
        </View>

        {/* Health Categories */}
        {healthCategories.map((category, index) => (
          <View key={index} style={styles.categoryCard}>
            <View style={styles.categoryHeader}>
              <View style={[styles.categoryIcon, { backgroundColor: category.color + '20' }]}>
                <Ionicons name={category.icon as any} size={24} color={category.color} />
              </View>
              <Text style={styles.categoryTitle}>{category.name}</Text>
              <TouchableOpacity>
                <Ionicons name="chevron-forward" size={20} color="#666" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.metricsGrid}>
              {Object.entries(category.data).map(([key, value]) => (
                <View key={key} style={styles.metricItem}>
                  <Text style={styles.metricLabel}>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</Text>
                  <Text style={[styles.metricValue, { color: category.color }]}>
                    {value.current}
                    {value.unit && <Text style={styles.metricUnit}> {value.unit}</Text>}
                  </Text>
                  {value.goal && (
                    <Text style={styles.metricGoal}>Goal: {value.goal} {value.unit}</Text>
                  )}
                  {value.range && (
                    <Text style={styles.metricRange}>Normal: {value.range}</Text>
                  )}
                  {value.change && (
                    <Text style={[styles.metricChange, { color: value.change > 0 ? '#FF6B6B' : '#4ECDC4' }]}>
                      {value.change > 0 ? '+' : ''}{value.change} {value.unit}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          </View>
        ))}

        <View style={{ height: 50 }} />
      </ScrollView>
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
  periodSelector: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  periodButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  activePeriodButton: {
    backgroundColor: '#4ECDC4',
    borderColor: '#4ECDC4',
  },
  periodText: {
    color: '#666',
    fontWeight: '600',
  },
  activePeriodText: {
    color: '#fff',
  },
  chartSection: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  chartValue: {
    fontSize: 16,
    color: '#4ECDC4',
    fontWeight: '600',
  },
  chart: {
    borderRadius: 16,
  },
  categoryCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricItem: {
    width: (width - 80) / 2,
    marginBottom: 15,
  },
  metricLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  metricUnit: {
    fontSize: 14,
    fontWeight: 'normal',
    color: '#666',
  },
  metricGoal: {
    fontSize: 12,
    color: '#888',
  },
  metricRange: {
    fontSize: 12,
    color: '#888',
  },
  metricChange: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default HealthDetailsScreen;