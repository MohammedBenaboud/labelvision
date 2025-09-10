// Supabase client setup for React Native (Expo)
// Requires: @supabase/supabase-js, react-native-url-polyfill, @react-native-async-storage/async-storage

import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import config from '../config/config';

const SUPABASE_URL = (config as any)?.apis?.supabase?.url || '';
const SUPABASE_ANON_KEY = (config as any)?.apis?.supabase?.anonKey || '';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage as any,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // Not needed in React Native
  },
});

export default supabase;