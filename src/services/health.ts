// Health service abstraction.
// For Expo Go testing, we return mock values. Later, you can swap implementations
// with Apple HealthKit / Google Fit via a config plugin and native modules.

export interface ActivityItem {
  type: string; // activity type like 'steps', 'distance', 'calories'
  value: string; // display value
  unit: string;
  icon?: string; // Ionicons name
  label?: string;
  goal?: string;
  color?: string;
  progress?: number; // 0-100
}

export async function requestHealthPermissions(): Promise<boolean> {
  // In Expo Go, real HealthKit permissions are unavailable.
  // Return true to allow UI to load mock data.
  return true;
}

export async function getTodaysActivities(): Promise<ActivityItem[]> {
  // Mock data — replace with real health sources later
  return [
    { type: 'steps', value: '8,547', unit: 'steps', icon: 'walk', label: 'Steps', goal: '10,000', color: '#FF6B6B', progress: 85 },
    { type: 'heart_rate', value: '72', unit: 'BPM', icon: 'heart', label: 'Heart Rate', color: '#4ECDC4', progress: 75 },
    { type: 'calories', value: '1,234', unit: 'cal', icon: 'flame', label: 'Calories', goal: '1,800', color: '#45B7D1', progress: 68 },
    { type: 'distance', value: '5.2', unit: 'km', icon: 'location', label: 'Distance', goal: '8', color: '#96CEB4', progress: 65 },
  ];
}