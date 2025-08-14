import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Database types will be generated later
export type Database = any;

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Validate required environment variables
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase credentials. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment variables.'
  );
}

// Validate URL format
if (!supabaseUrl.startsWith('https://') || !supabaseUrl.includes('.supabase.co')) {
  throw new Error(
    'Invalid Supabase URL format. Expected format: https://your-project.supabase.co'
  );
}

// Create Supabase client with proper configuration
export const supabase: SupabaseClient<Database> = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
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
