"use client";

import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi, type Customer, type Role, type Seller, type Session } from "./api";

type AuthContextValue = {
  session: Session | null;
  ready: boolean;
  customer: Customer | null;
  seller: Seller | null;
  refresh: () => Promise<Session | null>;
  setSession: (session: Session | null) => void;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSessionState] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const next = await authApi.me();
      setSessionState(next);
      return next;
    } catch {
      setSessionState(null);
      return null;
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  const setSession = useCallback((next: Session | null) => setSessionState(next), []);

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // The local session is dropped even if the network call fails.
    }
    setSessionState(null);
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const customer = session?.role === "customer" ? (session.user as Customer) : null;
    const seller = session?.role === "seller" ? (session.user as Seller) : null;
    return { session, ready, customer, seller, refresh, setSession, signOut };
  }, [session, ready, refresh, setSession, signOut]);

  return createElement(AuthContext.Provider, { value }, children);
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}

export function canUseRole(session: Session | null, role: Role) {
  return session?.role === role;
}
