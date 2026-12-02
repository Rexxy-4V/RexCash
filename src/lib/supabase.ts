// ============================================================
// RexCash — Supabase Client Configuration
// ============================================================
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// Base URL and Anon Key for Supabase project
export const SUPABASE_URL = 'https://oosvttckpajjdxhjzlpx.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_uTZMq311k3ImHcxTNkEnug_2ceO7szH';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export default supabase;
