// Supabase Client Configuration
// Uses CDN-based Supabase JS client (no build step required)

// === Configuration ===
// Option 1: Set these env vars and use a simple inject script (recommended)
// Option 2: Replace directly below (NOT recommended for production)

const SUPABASE_URL = 'https://your-project-id.supabase.co';
const SUPABASE_ANON_KEY = 'your-supabase-anon-key';

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Make available globally
window.supabaseClient = supabase;
