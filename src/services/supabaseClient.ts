import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Database } from '../types/database';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if credentials are placeholder values or missing
const isPlaceholderUrl = !supabaseUrl ||
  supabaseUrl.includes('your-project-id') ||
  supabaseUrl.includes('placeholder') ||
  supabaseUrl === 'https://your-project-id.supabase.co';

const isPlaceholderKey = !supabaseAnonKey ||
  supabaseAnonKey.includes('your_anon_key') ||
  supabaseAnonKey.includes('placeholder') ||
  supabaseAnonKey === 'your_anon_key_here';

// Export configuration status
export const isSupabaseConfigured = !isPlaceholderUrl && !isPlaceholderKey;

// Log configuration status for debugging
if (!isSupabaseConfigured) {
  console.warn('⚠️ Supabase not configured - using mock authentication mode');
  console.warn('To configure Supabase:');
  console.warn('1. Create a Supabase project at https://supabase.com');
  console.warn('2. Get your project URL and anon key from Settings > API');
  console.warn('3. Update your .env file with the real credentials');
}

// Validate required environment variables (only if not in development mode)
if (!isSupabaseConfigured && import.meta.env.PROD) {
  throw new Error(
    'Missing Supabase credentials. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment variables.'
  );
}

// Validate URL format (only for real URLs)
if (supabaseUrl && !isPlaceholderUrl && (!supabaseUrl.startsWith('https://') || !supabaseUrl.includes('.supabase.co'))) {
  throw new Error(
    'Invalid Supabase URL format. Expected format: https://your-project.supabase.co'
  );
}

// Create Supabase client with proper configuration
// Use placeholder values for development if real credentials are not provided
const clientUrl = isSupabaseConfigured ? supabaseUrl : 'https://demo.supabase.co';
const clientKey = isSupabaseConfigured ? supabaseAnonKey : 'demo-key';

export const supabase: SupabaseClient<Database> = createClient(clientUrl, clientKey, {
  auth: {
    autoRefreshToken: isSupabaseConfigured,
    persistSession: isSupabaseConfigured,
    detectSessionInUrl: isSupabaseConfigured,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

// Health check function
export const healthCheck = async (): Promise<{ status: 'healthy' | 'unhealthy'; error?: string }> => {
  try {
    const { data, error } = await supabase
      .from('health_check')
      .select('*')
      .limit(1);

    // Even if table doesn't exist, connection is working if we get a proper error response
    if (error && !error.message.includes('relation "public.health_check" does not exist')) {
      throw error;
    }

    return { status: 'healthy' };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

// Export connection status
export const isConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export default supabase;
