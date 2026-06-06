import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { onAuthChange } from '../lib/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(undefined); // undefined = loading
  const [profile, setProfile] = useState(null);

  // Fetch profile whenever user changes
  const loadProfile = async (u) => {
    if (!u) { setProfile(null); return; }
    try {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', u.id)
        .single();
      setProfile(data ?? null);
    } catch {
      setProfile(null);
    }
  };

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u);
      loadProfile(u);
    });

    // Listen for changes
    const sub = onAuthChange((u) => {
      setUser(u);
      loadProfile(u);
    });

    return () => sub.unsubscribe();
  }, []);

  const refreshProfile = () => loadProfile(user);

  return (
    <AuthContext.Provider value={{ user, profile, refreshProfile, loading: user === undefined }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
