// Supabase Auth wrapper
// Uses the same Supabase credentials from db.js

class Auth {
  static async init() {
    // Check if user is already logged in
    const { data: { session } } = await supabase.auth.getSession();
    return session?.user ?? null;
  }

  static async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    if (error) throw error;
    return data.user;
  }

  static async signUp(email, password) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password
    });
    if (error) throw error;
    return data.user;
  }

  static async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  static async getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  }

  static onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange((event, session) => {
      callback(event, session?.user ?? null);
    });
  }
}

// Initialize Supabase client (using same config as db.js)
const SUPABASE_URL = 'https://xrohzknpyshslhwsjnfw.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_XFd1rVf5VKWzSwgJGycGqw_iGfiQH5O';

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Export for use in other scripts
window.Auth = Auth;
