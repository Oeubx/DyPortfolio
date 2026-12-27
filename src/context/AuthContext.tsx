import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, isConfigured } from '../lib/supabaseClient';

const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL || '').trim();

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  isAdminAuthorized: boolean;
  isLoading: boolean;
  isConfigured: boolean;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
  }, []);

  useEffect(() => {
    if (!supabase || !isConfigured) {
      setIsLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const isAdmin = Boolean(
    user?.email &&
    (!ADMIN_EMAIL || user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase())
  );

  const isAdminAuthorized = isAdmin;

  const signInWithPassword = async (email: string, password: string) => {
    if (!supabase || !isConfigured) {
      throw new Error('Supabase is not configured. Check your environment variables.');
    }

    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      throw new Error('Please enter your admin email address.');
    }

    if (!password) {
      throw new Error('Please enter your admin password.');
    }

    if (ADMIN_EMAIL && normalized !== ADMIN_EMAIL.toLowerCase()) {
      throw new Error('This email is not authorized for admin access.');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalized,
      password,
    });

    if (error) {
      throw new Error(error.message);
    }

    const verifiedUser = data.user ?? data.session?.user ?? null;
    if (!verifiedUser?.email) {
      throw new Error('Sign in succeeded, but no active session was returned.');
    }

    if (ADMIN_EMAIL && verifiedUser.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      await supabase.auth.signOut();
      throw new Error('Authenticated account does not match the configured admin email.');
    }

    setUser(verifiedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        isAdminAuthorized,
        isLoading,
        isConfigured,
        signInWithPassword,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
