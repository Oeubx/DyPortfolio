import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, isConfigured } from '../lib/supabaseClient';

const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL || '').trim();
const OTP_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const OTP_EXPIRY_STORAGE_KEY = 'dyportfolio_admin_otp_expires_at';

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  isAdminAuthorized: boolean;
  otpExpiresAt: number | null;
  isLoading: boolean;
  isConfigured: boolean;
  sendAdminOtp: (email: string) => Promise<void>;
  verifyAdminOtp: (email: string, token: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function readStoredExpiry(): number | null {
  try {
    const raw = window.localStorage.getItem(OTP_EXPIRY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= Date.now()) {
      window.localStorage.removeItem(OTP_EXPIRY_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredExpiry(expiresAt: number | null) {
  try {
    if (expiresAt === null) {
      window.localStorage.removeItem(OTP_EXPIRY_STORAGE_KEY);
    } else {
      window.localStorage.setItem(OTP_EXPIRY_STORAGE_KEY, String(expiresAt));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [otpExpiresAt, setOtpExpiresAt] = useState<number | null>(() => readStoredExpiry());

  const signOut = useCallback(async () => {
    writeStoredExpiry(null);
    setOtpExpiresAt(null);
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
      setOtpExpiresAt(readStoredExpiry());
      setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
        writeStoredExpiry(null);
        setOtpExpiresAt(null);
      }
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Enforce 12-hour OTP window automatically
  useEffect(() => {
    if (!otpExpiresAt) return;
    const remaining = otpExpiresAt - Date.now();
    if (remaining <= 0) {
      signOut();
      return;
    }
    const timer = window.setTimeout(() => {
      signOut();
    }, remaining);
    return () => window.clearTimeout(timer);
  }, [otpExpiresAt, signOut]);

  const isAdmin = Boolean(
    user?.email &&
    ADMIN_EMAIL &&
    user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  const isAdminAuthorized = Boolean(
    isAdmin && otpExpiresAt !== null && otpExpiresAt > Date.now()
  );

  const sendAdminOtp = async (email: string) => {
    if (!supabase || !isConfigured) {
      throw new Error('Supabase is not configured. Check your environment variables.');
    }

    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      throw new Error('Please enter your admin email address.');
    }

    if (ADMIN_EMAIL && normalized !== ADMIN_EMAIL.toLowerCase()) {
      throw new Error('This email is not authorized for admin access.');
    }

    const { error } = await supabase.auth.signInWithOtp({
      email: normalized,
      options: {
        shouldCreateUser: false,
      },
    });

    if (error) {
      throw new Error(error.message);
    }
  };

  const verifyAdminOtp = async (email: string, token: string) => {
    if (!supabase || !isConfigured) {
      throw new Error('Supabase is not configured. Check your environment variables.');
    }

    const normalized = email.trim().toLowerCase();
    const cleanedToken = token.trim();
    if (!cleanedToken) {
      throw new Error('Please enter the 6-digit OTP code from your email.');
    }

    const { data, error } = await supabase.auth.verifyOtp({
      email: normalized,
      token: cleanedToken,
      type: 'email',
    });

    if (error) {
      throw new Error(error.message);
    }

    const verifiedUser = data.user ?? data.session?.user ?? null;
    if (!verifiedUser?.email) {
      throw new Error('OTP verified, but no active session was returned.');
    }

    if (ADMIN_EMAIL && verifiedUser.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      await supabase.auth.signOut();
      throw new Error('Authenticated account does not match the configured admin email.');
    }

    const expiresAt = Date.now() + OTP_TTL_MS;
    writeStoredExpiry(expiresAt);
    setOtpExpiresAt(expiresAt);
    setUser(verifiedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        isAdminAuthorized,
        otpExpiresAt,
        isLoading,
        isConfigured,
        sendAdminOtp,
        verifyAdminOtp,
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
