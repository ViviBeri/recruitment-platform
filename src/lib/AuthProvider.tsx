import { createContext, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import type { CandidateProfile } from "./candidateProfile";
import { authReducer, initialAuthState } from "./session";
import { supabase } from "./supabase";

type AuthContextValue = {
  session: import("@supabase/supabase-js").Session | null;
  loading: boolean;
  profileCache: CandidateProfile | null;
  cacheProfile: (profile: CandidateProfile) => void;
};
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialAuthState);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let active = true;
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) dispatch({ type: "SESSION_CHANGED", session: nextSession });
    });
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      dispatch({ type: "SESSION_CHANGED", session: error ? null : data.session });
      setLoading(false);
    }).catch(() => {
      if (active) {
        dispatch({ type: "SESSION_CHANGED", session: null });
        setLoading(false);
      }
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    session: state.session,
    loading,
    profileCache: state.profileCache,
    cacheProfile: (profile) => dispatch({ type: "PROFILE_CACHED", profile }),
  }), [state, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider.");
  return value;
}
