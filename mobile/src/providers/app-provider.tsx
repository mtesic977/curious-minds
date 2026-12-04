import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { InteractionKind, Lesson } from "@curious-minds/shared";
import {
  getInteractions,
  getLessons,
  getMobileUser,
  setInteraction,
  completeSignIn,
  signOut,
  type MobileUser,
} from "@/lib/api";

type AppContextValue = {
  lessons: Lesson[];
  liked: Set<number>;
  saved: Set<number>;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  user: MobileUser | null;
  refresh: () => Promise<void>;
  toggleInteraction: (id: number, kind: InteractionKind) => Promise<void>;
  finishSignIn: (token: string) => Promise<void>;
  logOut: () => Promise<void>;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [liked, setLiked] = useState(new Set<number>());
  const [saved, setSaved] = useState(new Set<number>());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<MobileUser | null>(null);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const [lessonData, interactionData, account] = await Promise.all([
        getLessons(),
        getInteractions(),
        getMobileUser(),
      ]);
      setLessons(lessonData);
      setLiked(new Set(interactionData.likedLessonIds));
      setSaved(new Set(interactionData.savedLessonIds));
      setUser(account);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load Curious Minds.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleInteraction = useCallback(async (id: number, kind: InteractionKind) => {
    const current = kind === "liked" ? liked : saved;
    const setter = kind === "liked" ? setLiked : setSaved;
    const active = !current.has(id);
    const previous = new Set(current);

    setter((values) => {
      const next = new Set(values);
      if (active) next.add(id);
      else next.delete(id);
      return next;
    });

    try {
      const state = await setInteraction(id, kind, active);
      setLiked(new Set(state.likedLessonIds));
      setSaved(new Set(state.savedLessonIds));
    } catch (updateError) {
      setter(previous);
      setError(updateError instanceof Error ? updateError.message : "Unable to update this lesson.");
    }
  }, [liked, saved]);

  const finishSignIn = useCallback(async (token: string) => {
    const account = await completeSignIn(token);
    setUser(account);
    await load(true);
  }, [load]);

  const logOut = useCallback(async () => {
    await signOut();
    setUser(null);
    await load(true);
  }, [load]);

  const value = useMemo(() => ({
    lessons,
    liked,
    saved,
    loading,
    refreshing,
    error,
    user,
    refresh: () => load(true),
    toggleInteraction,
    finishSignIn,
    logOut,
  }), [
    error,
    finishSignIn,
    lessons,
    liked,
    loading,
    logOut,
    refreshing,
    saved,
    toggleInteraction,
    user,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider.");
  return context;
}
