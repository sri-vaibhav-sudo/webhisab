// Simple Auth wrapper with hardcoded credentials
// =============================================
// CUSTOMIZE YOUR LOGIN CREDENTIALS HERE:
// =============================================
const USERNAME = 'admin';        // <-- Change this to your desired username
const PASSWORD = 'password123';  // <-- Change this to your desired password
// =============================================

class Auth {
  static init() {
    // Check if user is already logged in (from sessionStorage)
    const user = sessionStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  static async signIn(username, password) {
    if (username === USERNAME && password === PASSWORD) {
      const user = { username, name: 'Admin User' };
      sessionStorage.setItem('user', JSON.stringify(user));
      return user;
    }
    throw new Error('Invalid username or password');
  }

  static async signOut() {
    sessionStorage.removeItem('user');
  }

  static getCurrentUser() {
    const user = sessionStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  static onAuthStateChange(callback) {
    // Simple implementation - check on storage change
    window.addEventListener('storage', (e) => {
      if (e.key === 'user') {
        const user = e.newValue ? JSON.parse(e.newValue) : null;
        callback(user ? 'SIGNED_IN' : 'SIGNED_OUT', user);
      }
    });

    // Also check immediately
    const user = this.getCurrentUser();
    if (user) {
      callback('SIGNED_IN', user);
    }

    return { unsubscribe: () => {} };
  }
}

// Export for use in other scripts
window.Auth = Auth;