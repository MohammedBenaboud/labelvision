import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface HealthData {
  weight?: number; // in kg
  height?: number; // in cm
  age?: number;
  gender?: 'male' | 'female' | 'other';
  bloodType?: string;
  allergies?: string[];
  medicalConditions?: string[];
  medications?: string[];
  lastUpdated: string;
}

export interface HealthMetric {
  id: string;
  type: 'weight' | 'blood_pressure' | 'glucose' | 'cholesterol';
  value: number;
  unit: string;
  date: string;
  source: 'manual' | 'health_app' | 'lab_report';
}

const defaultHealthData: HealthData = {
  lastUpdated: new Date().toISOString(),
  allergies: [],
  medicalConditions: [],
  medications: [],
};

export const useHealthStore = () => {
  const [healthData, setHealthData] = useState<HealthData>(defaultHealthData);
  const [healthMetrics, setHealthMetrics] = useState<HealthMetric[]>([]);
  const [loading, setLoading] = useState(false);
  const [usageCount, setUsageCount] = useState(0);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    loadHealthData();
    loadHealthMetrics();
    loadUsageData();
  }, []);

  const loadHealthData = async () => {
    try {
      setLoading(true);
      const data = await AsyncStorage.getItem('healthData');
      if (data) {
        setHealthData({ ...defaultHealthData, ...JSON.parse(data) });
      }
    } catch (error) {
      console.error('Error loading health data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadHealthMetrics = async () => {
    try {
      const data = await AsyncStorage.getItem('healthMetrics');
      if (data) {
        setHealthMetrics(JSON.parse(data));
      }
    } catch (error) {
      console.error('Error loading health metrics:', error);
    }
  };

  const loadUsageData = async () => {
    try {
      const usage = await AsyncStorage.getItem('usageCount');
      const premium = await AsyncStorage.getItem('isPremium');
      if (usage) setUsageCount(parseInt(usage));
      if (premium) setIsPremium(JSON.parse(premium));
    } catch (error) {
      console.error('Error loading usage data:', error);
    }
  };

  const updateHealthData = async (newData: Partial<HealthData>) => {
    try {
      const updatedData = {
        ...healthData,
        ...newData,
        lastUpdated: new Date().toISOString(),
      };
      setHealthData(updatedData);
      await AsyncStorage.setItem('healthData', JSON.stringify(updatedData));
    } catch (error) {
      console.error('Error updating health data:', error);
      throw error;
    }
  };

  const addHealthMetric = async (metric: Omit<HealthMetric, 'id'>) => {
    try {
      const newMetric: HealthMetric = {
        ...metric,
        id: Date.now().toString(),
      };
      const updatedMetrics = [newMetric, ...healthMetrics];
      setHealthMetrics(updatedMetrics);
      await AsyncStorage.setItem('healthMetrics', JSON.stringify(updatedMetrics));
    } catch (error) {
      console.error('Error adding health metric:', error);
      throw error;
    }
  };

  const deleteHealthMetric = async (id: string) => {
    try {
      const updatedMetrics = healthMetrics.filter(metric => metric.id !== id);
      setHealthMetrics(updatedMetrics);
      await AsyncStorage.setItem('healthMetrics', JSON.stringify(updatedMetrics));
    } catch (error) {
      console.error('Error deleting health metric:', error);
      throw error;
    }
  };

  const incrementUsage = async () => {
    try {
      const newCount = usageCount + 1;
      setUsageCount(newCount);
      await AsyncStorage.setItem('usageCount', newCount.toString());
    } catch (error) {
      console.error('Error incrementing usage:', error);
    }
  };

  const canUseFeature = () => {
    return isPremium || usageCount < 3; // Free users get 3 uses
  };

  const upgradeToPremium = async () => {
    try {
      setIsPremium(true);
      await AsyncStorage.setItem('isPremium', JSON.stringify(true));
    } catch (error) {
      console.error('Error upgrading to premium:', error);
    }
  };

  const getLatestMetricByType = (type: HealthMetric['type']): HealthMetric | undefined => {
    return healthMetrics
      .filter(metric => metric.type === type)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
  };

  const getMetricHistory = (type: HealthMetric['type'], limit?: number): HealthMetric[] => {
    const filtered = healthMetrics
      .filter(metric => metric.type === type)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    return limit ? filtered.slice(0, limit) : filtered;
  };

  const calculateBMI = (): number | null => {
    if (healthData.weight && healthData.height) {
      const heightInMeters = healthData.height / 100;
      return healthData.weight / (heightInMeters * heightInMeters);
    }
    return null;
  };

  const getBMICategory = (): string | null => {
    const bmi = calculateBMI();
    if (!bmi) return null;

    if (bmi < 18.5) return 'underweight';
    if (bmi < 25) return 'normal';
    if (bmi < 30) return 'overweight';
    return 'obese';
  };

  return {
    healthData,
    healthMetrics,
    loading,
    usageCount,
    isPremium,
    updateHealthData,
    addHealthMetric,
    deleteHealthMetric,
    incrementUsage,
    canUseFeature,
    upgradeToPremium,
    getLatestMetricByType,
    getMetricHistory,
    calculateBMI,
    getBMICategory,
  };
};