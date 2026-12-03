import type { Session } from "@supabase/supabase-js";
import type { CandidateProfile } from "./candidateProfile";

export type AuthState = { session: Session | null; profileCache: CandidateProfile | null };
export type AuthAction =
  | { type: "SESSION_CHANGED"; session: Session | null }
  | { type: "PROFILE_CACHED"; profile: CandidateProfile };

export const initialAuthState: AuthState = { session: null, profileCache: null };

export function authReducer(state: AuthState, action: AuthAction): AuthState {
  if (action.type === "SESSION_CHANGED") {
    const sameUser = state.session?.user.id && state.session.user.id === action.session?.user.id;
    return { session: action.session, profileCache: sameUser ? state.profileCache : null };
  }
  if (!state.session || state.session.user.id !== action.profile.id) return state;
  return { ...state, profileCache: action.profile };
}
