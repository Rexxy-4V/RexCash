// ============================================================
// RexCash — AppContext: Global State + Supabase Cloud Sync
// ============================================================
import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useMemo,
  useState,
  useRef,
  type ReactNode,
} from 'react';
import { AppState as RNAppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import type { Session, User } from '@supabase/supabase-js';
import {
  BrutalAlertModal,
  type BrutalAlertOptions,
} from '../components/BrutalAlertModal';
import {
  saveCachedUser,
  loadCachedUser,
  loadSyncQueue,
  saveSyncQueue,
  enqueueSyncOp,
  clearSyncQueue,
  executeSyncOperation,
  type CachedUserSnapshot,
  type SyncOperation,
} from '../utils/syncQueue';

import type {
  AppState,
  UserProfile,
  KantongItem,
  Transaction,
  TransactionType,
  SavingsGoal,
  AppSettings,
} from '../types';
import {
  generateId,
  getRemainingDaysToPayday,
  getDailySisa,
  formatIDR,
} from '../utils/finance';
import {
  ACHIEVEMENTS_CATALOG,
  evaluateAchievements,
} from '../data/achievements';
import { supabase } from '../lib/supabase';
import {
  AVAILABLE_THEMES,
  DEFAULT_THEME_ID,
  NEO_MANGA_CRIMSON_THEME,
  THEME_STORAGE_KEYS,
  isValidAppTheme,
  type AppTheme,
} from '../theme/themes';

// Helper regex to check valid UUID format
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isValidUUID = (str?: string | null): boolean => Boolean(str && UUID_REGEX.test(str));

// ─── User-scoped Cache Key ───────────────────────────────────
const getUserStorageKey = (userId?: string | null) =>
  userId ? `rexcash_app_state_${userId}` : 'rexcash_app_state_guest';

const getAchievementsStorageKey = (userId?: string | null) =>
  userId ? `rexcash_achievements_${userId}` : 'rexcash_achievements_guest';

const SETTINGS_STORAGE_KEY = 'rexcash_app_settings';
const PIN_STORAGE_KEY = 'rexcash_app_pin';

const DEFAULT_SETTINGS: AppSettings = {
  pinLockEnabled: false,
  smartSplitEnabled: false,
  dailyOverspendAlarm: true,
};

// ─── Default clean initial state ──────────────────────────────
const DEFAULT_STATE: AppState = {
  userProfile: {
    name: 'REX',
    avatar: 'R',
    avatarUri: null,
    paydayDate: 25,
    dailyLimit: 0,
    totalBalance: 0,
  },
  kantongList: [
    { id: 'makan', name: 'Makan', iconName: 'Utensils', budget: 0, spent: 0 },
    { id: 'transport', name: 'Transport', iconName: 'Train', budget: 0, spent: 0 },
    { id: 'jajan', name: 'Jajan', iconName: 'Coffee', budget: 0, spent: 0 },
    { id: 'tagihan', name: 'Tagihan', iconName: 'Zap', budget: 0, spent: 0 },
  ],
  transactions: [],
  savingsGoals: [],
  unlockedAchievements: [],
  settings: DEFAULT_SETTINGS,
};

// ─── Action types ─────────────────────────────────────────────
type Action =
  | { type: 'LOAD_STATE'; payload: AppState }
  | { type: 'RESET_DATA' }
  | { type: 'UPDATE_PROFILE'; payload: Partial<UserProfile> }
  | { type: 'SET_KANTONG_LIST'; payload: KantongItem[] }
  | { type: 'ADD_KANTONG'; payload: KantongItem }
  | { type: 'UPDATE_KANTONG'; payload: { id: string; updates: Partial<KantongItem> } }
  | { type: 'DELETE_KANTONG'; payload: string }
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'UPDATE_TRANSACTION_ID'; payload: { oldId: string; newId: string } }
  | { type: 'DELETE_TRANSACTION'; payload: string }
  | { type: 'SET_SAVINGS_GOALS'; payload: SavingsGoal[] }
  | { type: 'ADD_SAVINGS_GOAL'; payload: SavingsGoal }
  | { type: 'UPDATE_SAVINGS_GOAL'; payload: { id: string; updates: Partial<SavingsGoal> } }
  | { type: 'CONTRIBUTE_SAVINGS_GOAL'; payload: { id: string; amount: number } }
  | { type: 'DELETE_SAVINGS_GOAL'; payload: string }
  | { type: 'SET_UNLOCKED_ACHIEVEMENTS'; payload: string[] }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<AppSettings> };

// ─── Reducer ─────────────────────────────────────────────────
function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOAD_STATE':
      return action.payload;

    case 'RESET_DATA':
      return {
        ...DEFAULT_STATE,
        userProfile: { ...DEFAULT_STATE.userProfile },
        kantongList: DEFAULT_STATE.kantongList.map((k) => ({ ...k })),
        transactions: [],
        savingsGoals: [],
        unlockedAchievements: [],
        settings: state.settings,
      };

    case 'UPDATE_PROFILE': {
      const updatedProfile = { ...state.userProfile, ...action.payload };
      if (action.payload.name) {
        updatedProfile.avatar = action.payload.name.trim().charAt(0).toUpperCase() || 'R';
      }
      return { ...state, userProfile: updatedProfile };
    }

    case 'SET_KANTONG_LIST': {
      return { ...state, kantongList: action.payload };
    }

    case 'ADD_KANTONG': {
      return { ...state, kantongList: [...state.kantongList, action.payload] };
    }

    case 'UPDATE_KANTONG': {
      return {
        ...state,
        kantongList: state.kantongList.map((k) =>
          k.id === action.payload.id ? { ...k, ...action.payload.updates } : k,
        ),
      };
    }

    case 'DELETE_KANTONG': {
      return {
        ...state,
        kantongList: state.kantongList.filter((k) => k.id !== action.payload),
      };
    }

    case 'ADD_TRANSACTION': {
      const tx = action.payload;
      const { type, amount, categoryId } = tx;

      // Update balance
      let newBalance = state.userProfile.totalBalance;
      if (type === 'expense') {
        newBalance = Math.max(0, newBalance - amount);
      } else {
        newBalance = newBalance + amount;
      }

      // Update pocket spent (only for expense)
      let newKantongList = state.kantongList;
      if (type === 'expense') {
        newKantongList = state.kantongList.map((k) =>
          k.id === categoryId ? { ...k, spent: k.spent + amount } : k,
        );
      }

      return {
        ...state,
        userProfile: { ...state.userProfile, totalBalance: newBalance },
        kantongList: newKantongList,
        transactions: [tx, ...state.transactions],
      };
    }

    case 'UPDATE_TRANSACTION_ID': {
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.payload.oldId ? { ...t, id: action.payload.newId } : t,
        ),
      };
    }

    case 'DELETE_TRANSACTION': {
      const tx = state.transactions.find((t) => t.id === action.payload);
      if (!tx) return state;

      // Reverse balance
      let newBalance = state.userProfile.totalBalance;
      if (tx.type === 'expense') {
        newBalance = newBalance + tx.amount;
      } else {
        newBalance = Math.max(0, newBalance - tx.amount);
      }

      // Reverse pocket spent
      let newKantongList = state.kantongList;
      if (tx.type === 'expense') {
        newKantongList = state.kantongList.map((k) =>
          k.id === tx.categoryId ? { ...k, spent: Math.max(0, k.spent - tx.amount) } : k,
        );
      }

      return {
        ...state,
        userProfile: { ...state.userProfile, totalBalance: newBalance },
        kantongList: newKantongList,
        transactions: state.transactions.filter((t) => t.id !== action.payload),
      };
    }

    case 'SET_SAVINGS_GOALS':
      return { ...state, savingsGoals: action.payload };

    case 'ADD_SAVINGS_GOAL':
      return { ...state, savingsGoals: [action.payload, ...state.savingsGoals] };

    case 'UPDATE_SAVINGS_GOAL':
      return {
        ...state,
        savingsGoals: state.savingsGoals.map((g) =>
          g.id === action.payload.id ? { ...g, ...action.payload.updates } : g,
        ),
      };

    case 'CONTRIBUTE_SAVINGS_GOAL': {
      const { id, amount } = action.payload;
      const newBalance = Math.max(0, state.userProfile.totalBalance - amount);
      return {
        ...state,
        userProfile: { ...state.userProfile, totalBalance: newBalance },
        savingsGoals: state.savingsGoals.map((g) =>
          g.id === id
            ? { ...g, currentAmount: Math.min(g.targetAmount, g.currentAmount + amount) }
            : g,
        ),
      };
    }

    case 'DELETE_SAVINGS_GOAL':
      return {
        ...state,
        savingsGoals: state.savingsGoals.filter((g) => g.id !== action.payload),
      };

    case 'SET_UNLOCKED_ACHIEVEMENTS':
      return { ...state, unlockedAchievements: action.payload };

    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };

    default:
      return state;
  }
}

// ─── Context Interface ────────────────────────────────────────
interface AppContextValue {
  state: AppState;
  isLoaded: boolean;
  session: Session | null;
  isAuthenticated: boolean;
  isOnline: boolean;
  isSyncing: boolean;
  pendingSyncCount: number;
  flushSyncQueue: () => Promise<void>;
  user: User | null;
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
  addKantong: (kantong: Omit<KantongItem, 'id' | 'spent'>) => Promise<void>;
  updateKantong: (id: string, updates: Partial<KantongItem>) => Promise<void>;
  deleteKantong: (id: string) => Promise<void>;
  updatePocketsOrder: (configs: { id: string; visible?: boolean }[]) => Promise<void>;
  addTransaction: (payload: {
    type: TransactionType;
    amount: number;
    categoryId: string;
    categoryName: string;
    note: string;
    date?: string;
  }) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  addSavingsGoal: (goal: Omit<SavingsGoal, 'id' | 'currentAmount'>) => Promise<void>;
  contributeToGoal: (goalId: string, amount: number) => Promise<{ success: boolean; message?: string }>;
  deleteSavingsGoal: (goalId: string) => Promise<void>;
  updateSettings: (updates: Partial<AppSettings>) => Promise<void>;
  hasPin: boolean;
  savePin: (pin: string) => Promise<void>;
  verifyPin: (pin: string) => Promise<boolean>;
  removePin: () => Promise<void>;
  resetAllData: () => Promise<void>;
  refreshData: () => Promise<void>;
  showAlert: (options: BrutalAlertOptions) => void;
  activeTheme: AppTheme;
  availableThemes: AppTheme[];
  setActiveTheme: (themeId: string) => Promise<void>;
  installNewTheme: (themeData: AppTheme) => Promise<void>;
}

// ─── Context ─────────────────────────────────────────────────
const AppContext = createContext<AppContextValue | null>(null);

// ─── Provider Component ───────────────────────────────────────
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, DEFAULT_STATE);
  const [isLoaded, setIsLoaded] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [cachedUser, setCachedUser] = useState<CachedUserSnapshot | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [hasPin, setHasPin] = useState(false);
  const [alertOptions, setAlertOptions] = useState<BrutalAlertOptions | null>(null);
  const [activeThemeId, setActiveThemeId] = useState<string>(DEFAULT_THEME_ID);
  const [customDownloadedThemes, setCustomDownloadedThemes] = useState<AppTheme[]>([]);

  const isOnlineRef = useRef(isOnline);
  isOnlineRef.current = isOnline;
  const cachedUserRef = useRef(cachedUser);
  cachedUserRef.current = cachedUser;
  const isSyncingRef = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(PIN_STORAGE_KEY)
      .then((storedPin) => {
        setHasPin(Boolean(storedPin && storedPin.length === 4));
      })
      .catch(() => {});

    // Load Dynamic Theme Engine preferences
    Promise.all([
      AsyncStorage.getItem(THEME_STORAGE_KEYS.DOWNLOADED_THEMES),
      AsyncStorage.getItem(THEME_STORAGE_KEYS.ACTIVE_THEME),
    ])
      .then(([downloadedRaw, savedThemeId]) => {
        let parsedDownloaded: AppTheme[] = [];
        if (downloadedRaw) {
          try {
            const arr = JSON.parse(downloadedRaw);
            if (Array.isArray(arr)) {
              parsedDownloaded = arr.filter(isValidAppTheme);
              setCustomDownloadedThemes(parsedDownloaded);
            }
          } catch (_) {}
        }

        if (savedThemeId && typeof savedThemeId === 'string') {
          const allKnown = [...AVAILABLE_THEMES, ...parsedDownloaded];
          if (allKnown.some((t) => t.id === savedThemeId)) {
            setActiveThemeId(savedThemeId);
          } else {
            setActiveThemeId(DEFAULT_THEME_ID);
          }
        }
      })
      .catch(() => {});
  }, []);

  const availableThemes = useMemo<AppTheme[]>(() => {
    const map = new Map<string, AppTheme>();
    for (const t of AVAILABLE_THEMES) map.set(t.id, t);
    for (const t of customDownloadedThemes) map.set(t.id, t);
    return Array.from(map.values());
  }, [customDownloadedThemes]);

  const activeTheme = useMemo<AppTheme>(() => {
    return availableThemes.find((t) => t.id === activeThemeId) ?? NEO_MANGA_CRIMSON_THEME;
  }, [availableThemes, activeThemeId]);

  const setActiveTheme = useCallback(
    async (themeId: string) => {
      const exists = availableThemes.some((t) => t.id === themeId);
      const nextId = exists ? themeId : DEFAULT_THEME_ID;
      setActiveThemeId(nextId);
      try {
        await AsyncStorage.setItem(THEME_STORAGE_KEYS.ACTIVE_THEME, nextId);
      } catch (_) {}
    },
    [availableThemes],
  );

  const installNewTheme = useCallback(async (themeData: AppTheme) => {
    if (!isValidAppTheme(themeData)) {
      throw new Error('Format tema tidak valid.');
    }
    setCustomDownloadedThemes((prev) => {
      const filtered = prev.filter((t) => t.id !== themeData.id);
      const next = [...filtered, themeData];
      AsyncStorage.setItem(THEME_STORAGE_KEYS.DOWNLOADED_THEMES, JSON.stringify(next)).catch(
        () => {},
      );
      return next;
    });
  }, []);

  const savePin = useCallback(async (pin: string) => {
    await AsyncStorage.setItem(PIN_STORAGE_KEY, pin);
    setHasPin(true);
  }, []);

  const verifyPin = useCallback(async (pin: string): Promise<boolean> => {
    try {
      const storedPin = await AsyncStorage.getItem(PIN_STORAGE_KEY);
      return storedPin === pin;
    } catch {
      return false;
    }
  }, []);

  const removePin = useCallback(async () => {
    await AsyncStorage.removeItem(PIN_STORAGE_KEY);
    setHasPin(false);
  }, []);

  const showAlert = useCallback((options: BrutalAlertOptions) => {
    setAlertOptions(options);
  }, []);

  const closeAlert = useCallback(() => {
    setAlertOptions(null);
  }, []);

  // Keep a ref to the latest state to avoid stale closures in callbacks
  const stateRef = useRef(state);
  stateRef.current = state;

  const sessionRef = useRef(session);
  sessionRef.current = session;

  // 1. Fetch complete user data from Supabase
  const fetchSupabaseData = useCallback(async (userId: string) => {
    try {
      // 1. First, check user-scoped cache for instant offline responsiveness
      const cacheKey = getUserStorageKey(userId);
      const cachedRaw = await AsyncStorage.getItem(cacheKey);
      if (cachedRaw) {
        try {
          const cached = JSON.parse(cachedRaw) as AppState;
          dispatch({ type: 'LOAD_STATE', payload: cached });
        } catch (_) {}
      }

      // If offline, stop cleanly after loading local cache
      if (!isOnlineRef.current) {
        return;
      }

      // 2. Fetch Profile from Supabase
      let { data: profileData, error: profErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (profErr) {
        console.warn('Error fetching profile from Supabase:', profErr.message);
      }

      // If profile does not exist yet in Supabase, create it
      if (!profileData) {
        const { data: newProfile, error: createProfErr } = await supabase
          .from('profiles')
          .insert({ id: userId, nama: 'Rex User', payday_date: 25, total_balance: 0 })
          .select()
          .single();

        if (!createProfErr && newProfile) {
          profileData = newProfile;
        }
      }

      // 3. Fetch Pockets from Supabase
      let { data: pocketsData, error: pockErr } = await supabase
        .from('pockets')
        .select('*')
        .eq('user_id', userId)
        .order('sort_order', { ascending: true });

      if (pockErr) {
        console.warn('Error fetching pockets from Supabase:', pockErr.message);
      }

      // If user has 0 pockets in Supabase (fresh user), automatically create the 4 default template pockets
      if (!pocketsData || pocketsData.length === 0) {
        const defaultTemplates = [
          { user_id: userId, name: 'Makan', icon: 'Utensils', budget: 0, spent: 0, sort_order: 1, is_visible_home: true },
          { user_id: userId, name: 'Transport', icon: 'Train', budget: 0, spent: 0, sort_order: 2, is_visible_home: true },
          { user_id: userId, name: 'Jajan', icon: 'Coffee', budget: 0, spent: 0, sort_order: 3, is_visible_home: true },
          { user_id: userId, name: 'Tagihan', icon: 'Zap', budget: 0, spent: 0, sort_order: 4, is_visible_home: true },
        ];
        const { data: createdPockets, error: createPockErr } = await supabase
          .from('pockets')
          .insert(defaultTemplates)
          .select();

        if (!createPockErr && createdPockets) {
          pocketsData = createdPockets;
        }
      }

      // 4. Fetch Transactions from Supabase
      const { data: transactionsData, error: txErr } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false });

      if (txErr) {
        console.warn('Error fetching transactions from Supabase:', txErr.message);
      }

      // 5. Construct mapped transactions
      const mappedTransactions: Transaction[] = (transactionsData || []).map((row: any) => ({
        id: String(row.id),
        type: row.type as TransactionType,
        amount: Number(row.amount || 0),
        categoryId: row.pocket_id ? String(row.pocket_id) : (row.type === 'income' ? 'income' : 'lainnya'),
        categoryName: row.category_name || (row.type === 'income' ? 'Pemasukan' : 'Pengeluaran'),
        note: row.note || '',
        date: row.date || row.created_at || new Date().toISOString(),
      }));

      // 6. Recalculate pocket spent dynamically from transactions to guarantee 100% consistency
      const mappedPockets: KantongItem[] = (pocketsData || []).map((row: any) => {
        const pocketId = String(row.id);
        const actualSpent = mappedTransactions
          .filter((t) => t.type === 'expense' && t.categoryId === pocketId)
          .reduce((sum, t) => sum + t.amount, 0);

        return {
          id: pocketId,
          name: row.name,
          iconName: row.icon || 'Wallet',
          budget: Number(row.budget || 0),
          spent: actualSpent > 0 ? actualSpent : Number(row.spent || 0),
        };
      });

      // 7. Fetch Savings Goals from Supabase (graceful if table isn't created yet)
      let mappedGoals: SavingsGoal[] = [];
      try {
        const { data: goalsData, error: goalsErr } = await supabase
          .from('savings_goals')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (!goalsErr && goalsData) {
          const cachedGoalsMap = new Map(
            (stateRef.current.savingsGoals || []).map((g) => [g.id, g.imageUri]),
          );
          mappedGoals = goalsData.map((row: any) => ({
            id: String(row.id),
            title: row.title,
            subtitle: row.subtitle || 'Target Impian',
            targetAmount: Number(row.target_amount || 0),
            currentAmount: Number(row.current_amount || 0),
            deadline: row.deadline || 'Des 2027',
            iconName: (row.icon_name as SavingsGoal['iconName']) || 'target',
            imageUri: row.image_uri || cachedGoalsMap.get(String(row.id)) || undefined,
            createdAt: row.created_at,
          }));
        }
      } catch (_) {}

      // 8. Load Local Settings & Achievements from AsyncStorage
      let loadedSettings: AppSettings = DEFAULT_SETTINGS;
      try {
        const rawSettings = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
        if (rawSettings) {
          loadedSettings = { ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) };
        }
      } catch (_) {}

      let loadedAchievements: string[] = [];
      try {
        const rawAch = await AsyncStorage.getItem(getAchievementsStorageKey(userId));
        if (rawAch) {
          loadedAchievements = JSON.parse(rawAch) as string[];
        }
      } catch (_) {}

      // 9. Construct UserProfile
      const userName = profileData?.nama || 'REX';
      const userProfile: UserProfile = {
        name: userName,
        avatar: userName.trim().charAt(0).toUpperCase() || 'R',
        avatarUri: profileData?.avatar_url || null,
        paydayDate: profileData?.payday_date || 25,
        dailyLimit: 0,
        totalBalance: Number(profileData?.total_balance || 0),
      };

      const baseState: AppState = {
        userProfile,
        kantongList: mappedPockets,
        transactions: mappedTransactions,
        savingsGoals: mappedGoals,
        unlockedAchievements: loadedAchievements,
        settings: loadedSettings,
      };

      const evaluatedAchievements = evaluateAchievements(baseState);
      const finalState: AppState = {
        ...baseState,
        unlockedAchievements: evaluatedAchievements,
      };

      dispatch({ type: 'LOAD_STATE', payload: finalState });
      AsyncStorage.setItem(cacheKey, JSON.stringify(finalState)).catch(() => {});
      AsyncStorage.setItem(
        getAchievementsStorageKey(userId),
        JSON.stringify(evaluatedAchievements),
      ).catch(() => {});
    } catch (err) {
      console.error('Fatal exception fetching Supabase data:', err);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const flushSyncQueue = useCallback(async () => {
    if (isSyncingRef.current || !isOnlineRef.current) return;
    const activeUserId = sessionRef.current?.user?.id ?? cachedUserRef.current?.id;
    if (!activeUserId) return;

    const queue = await loadSyncQueue();
    if (queue.length === 0) {
      setPendingSyncCount(0);
      return;
    }

    isSyncingRef.current = true;
    setIsSyncing(true);

    try {
      const remaining: SyncOperation[] = [];
      for (const op of queue) {
        if (op.userId !== activeUserId) {
          remaining.push(op);
          continue;
        }
        const ok = await executeSyncOperation(op);
        if (!ok) {
          remaining.push(op);
        }
      }

      await saveSyncQueue(remaining);
      setPendingSyncCount(remaining.length);

      if (remaining.length === 0 && sessionRef.current?.user?.id) {
        await fetchSupabaseData(sessionRef.current.user.id);
      }
    } finally {
      isSyncingRef.current = false;
      setIsSyncing(false);
    }
  }, [fetchSupabaseData]);

  // Network connectivity & AppState auto-sync monitor
  useEffect(() => {
    loadSyncQueue().then((q) => setPendingSyncCount(q.length)).catch(() => {});

    const unsubNet = NetInfo.addEventListener((netState) => {
      const online = Boolean(netState.isConnected && netState.isInternetReachable !== false);
      const wasOffline = !isOnlineRef.current;
      isOnlineRef.current = online;
      setIsOnline(online);

      if (online && wasOffline) {
        flushSyncQueue();
      }
    });

    const appStateSub = RNAppState.addEventListener('change', (nextState) => {
      if (nextState === 'active' && isOnlineRef.current) {
        flushSyncQueue();
      }
    });

    return () => {
      unsubNet();
      appStateSub.remove();
    };
  }, [flushSyncQueue]);

  // 2. Auth State Listener with Offline Cached User Fallback
  useEffect(() => {
    AsyncStorage.getItem(SETTINGS_STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          try {
            dispatch({ type: 'UPDATE_SETTINGS', payload: JSON.parse(raw) });
          } catch (_) {}
        }
      })
      .catch(() => {});

    supabase.auth.getSession().then(async ({ data: { session: initialSession } }) => {
      setSession(initialSession);
      if (initialSession?.user?.id) {
        const snapshot: CachedUserSnapshot = {
          id: initialSession.user.id,
          email: initialSession.user.email,
          cachedAt: new Date().toISOString(),
        };
        setCachedUser(snapshot);
        saveCachedUser(snapshot);
        await fetchSupabaseData(initialSession.user.id);
        flushSyncQueue();
      } else {
        const cached = await loadCachedUser();
        if (cached) {
          setCachedUser(cached);
          await fetchSupabaseData(cached.id);
        } else {
          setIsLoaded(true);
        }
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, currentSession) => {
      setSession(currentSession);

      if (event === 'SIGNED_OUT') {
        // Explicit logout: clear ONLY in-memory state & local session cache
        saveCachedUser(null);
        clearSyncQueue();
        setCachedUser(null);
        setPendingSyncCount(0);
        dispatch({ type: 'RESET_DATA' });
        setIsLoaded(true);
      } else if (currentSession?.user?.id) {
        const snapshot: CachedUserSnapshot = {
          id: currentSession.user.id,
          email: currentSession.user.email,
          cachedAt: new Date().toISOString(),
        };
        setCachedUser(snapshot);
        saveCachedUser(snapshot);
        fetchSupabaseData(currentSession.user.id).then(() => flushSyncQueue());
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchSupabaseData, flushSyncQueue]);

  // 3. Persist local cache for active user (online or offline cached user)
  useEffect(() => {
    const activeUserId = session?.user?.id ?? cachedUser?.id;
    if (!isLoaded || !activeUserId) return;
    const cacheKey = getUserStorageKey(activeUserId);
    AsyncStorage.setItem(cacheKey, JSON.stringify(state)).catch(() => {});
  }, [state, isLoaded, session, cachedUser]);

  // ─── Cloud-Synced Actions ───────────────────────────────────

  const updateUserProfile = useCallback(async (updates: Partial<UserProfile>) => {
    const sanitizedUpdates: Partial<UserProfile> = {};
    if (updates.name !== undefined) {
      sanitizedUpdates.name = updates.name.trim().slice(0, 50);
    }
    if (updates.avatar !== undefined) {
      sanitizedUpdates.avatar = updates.avatar.trim().slice(0, 5);
    }
    if (updates.avatarUri !== undefined) {
      sanitizedUpdates.avatarUri = updates.avatarUri;
    }
    if (updates.paydayDate !== undefined) {
      sanitizedUpdates.paydayDate = Math.min(31, Math.max(1, Math.floor(updates.paydayDate)));
    }
    if (updates.totalBalance !== undefined) {
      sanitizedUpdates.totalBalance = Math.max(
        0,
        Math.min(100_000_000_000_000, Number.isFinite(updates.totalBalance) ? Math.floor(updates.totalBalance) : 0),
      );
    }

    dispatch({ type: 'UPDATE_PROFILE', payload: sanitizedUpdates });

    const activeUserId = sessionRef.current?.user?.id ?? cachedUserRef.current?.id;
    if (activeUserId) {
      const dbUpdates: any = { updated_at: new Date().toISOString() };
      if (sanitizedUpdates.name !== undefined) dbUpdates.nama = sanitizedUpdates.name;
      if (sanitizedUpdates.avatarUri !== undefined) dbUpdates.avatar_url = sanitizedUpdates.avatarUri;
      if (sanitizedUpdates.paydayDate !== undefined) dbUpdates.payday_date = sanitizedUpdates.paydayDate;
      if (sanitizedUpdates.totalBalance !== undefined) dbUpdates.total_balance = sanitizedUpdates.totalBalance;

      let synced = false;
      if (isOnlineRef.current) {
        try {
          const { error } = await supabase
            .from('profiles')
            .upsert({ id: activeUserId, ...dbUpdates });
          synced = !error;
        } catch (_) {}
      }

      if (!synced) {
        const nextQueue = await enqueueSyncOp({
          userId: activeUserId,
          entity: 'profile',
          action: 'upsert',
          payload: dbUpdates,
        });
        setPendingSyncCount(nextQueue.length);
      }
    }
  }, []);

  const addKantong = useCallback(async (kantong: Omit<KantongItem, 'id' | 'spent'>) => {
    const tempId = generateId();
    const sanitizedName = kantong.name.trim().slice(0, 30);
    const sanitizedBudget = Math.max(
      0,
      Math.min(100_000_000_000, Number.isFinite(kantong.budget) ? Math.floor(kantong.budget) : 0),
    );

    const newKantong: KantongItem = {
      ...kantong,
      name: sanitizedName,
      budget: sanitizedBudget,
      id: tempId,
      spent: 0,
    };
    dispatch({ type: 'ADD_KANTONG', payload: newKantong });

    const activeUserId = sessionRef.current?.user?.id ?? cachedUserRef.current?.id;
    const currentState = stateRef.current;

    if (activeUserId) {
      const pocketPayload = {
        name: sanitizedName,
        icon: kantong.iconName,
        budget: sanitizedBudget,
        spent: 0,
        sort_order: currentState.kantongList.length + 1,
        is_visible_home: true,
      };
      let synced = false;
      if (isOnlineRef.current) {
        try {
          const { data, error } = await supabase
            .from('pockets')
            .insert({ user_id: activeUserId, ...pocketPayload })
            .select()
            .single();

          if (!error && data) {
            synced = true;
            dispatch({
              type: 'UPDATE_KANTONG',
              payload: { id: tempId, updates: { id: String(data.id) } },
            });
          }
        } catch (_) {}
      }

      if (!synced) {
        const nextQueue = await enqueueSyncOp({
          userId: activeUserId,
          entity: 'pocket',
          action: 'insert',
          payload: pocketPayload,
          localId: tempId,
        });
        setPendingSyncCount(nextQueue.length);
      }
    }
  }, []);

  const updateKantong = useCallback(async (id: string, updates: Partial<KantongItem>) => {
    const sanitizedUpdates: Partial<KantongItem> = { ...updates };
    if (updates.name !== undefined) {
      sanitizedUpdates.name = updates.name.trim().slice(0, 30);
    }
    if (updates.budget !== undefined) {
      sanitizedUpdates.budget = Math.max(
        0,
        Math.min(100_000_000_000, Number.isFinite(updates.budget) ? Math.floor(updates.budget) : 0),
      );
    }
    if (updates.spent !== undefined) {
      sanitizedUpdates.spent = Math.max(
        0,
        Math.min(100_000_000_000, Number.isFinite(updates.spent) ? Math.floor(updates.spent) : 0),
      );
    }

    dispatch({ type: 'UPDATE_KANTONG', payload: { id, updates: sanitizedUpdates } });

    const activeUserId = sessionRef.current?.user?.id ?? cachedUserRef.current?.id;
    if (activeUserId) {
      const dbUpdates: any = {};
      if (sanitizedUpdates.name !== undefined) dbUpdates.name = sanitizedUpdates.name;
      if (sanitizedUpdates.iconName !== undefined) dbUpdates.icon = sanitizedUpdates.iconName;
      if (sanitizedUpdates.budget !== undefined) dbUpdates.budget = sanitizedUpdates.budget;
      if (sanitizedUpdates.spent !== undefined) dbUpdates.spent = sanitizedUpdates.spent;

      if (Object.keys(dbUpdates).length > 0) {
        let synced = false;
        if (isOnlineRef.current) {
          try {
            const { error } = await supabase
              .from('pockets')
              .update(dbUpdates)
              .eq('id', id)
              .eq('user_id', activeUserId);
            synced = !error;
          } catch (_) {}
        }
        if (!synced) {
          const nextQueue = await enqueueSyncOp({
            userId: activeUserId,
            entity: 'pocket',
            action: 'update',
            payload: { id, ...dbUpdates },
          });
          setPendingSyncCount(nextQueue.length);
        }
      }
    }
  }, []);

  const deleteKantong = useCallback(async (id: string) => {
    dispatch({ type: 'DELETE_KANTONG', payload: id });

    const activeUserId = sessionRef.current?.user?.id ?? cachedUserRef.current?.id;
    if (activeUserId) {
      let synced = false;
      if (isOnlineRef.current) {
        try {
          const { error } = await supabase
            .from('pockets')
            .delete()
            .eq('id', id)
            .eq('user_id', activeUserId);
          synced = !error;
        } catch (_) {}
      }
      if (!synced) {
        const nextQueue = await enqueueSyncOp({
          userId: activeUserId,
          entity: 'pocket',
          action: 'delete',
          payload: { id },
        });
        setPendingSyncCount(nextQueue.length);
      }
    }
  }, []);

  const updatePocketsOrder = useCallback(
    async (configs: { id: string; visible?: boolean }[]) => {
      // 1. Re-sort local in-memory kantongList
      const orderMap = new Map(configs.map((c, idx) => [c.id, idx + 1]));
      const sorted = [...stateRef.current.kantongList].sort((a, b) => {
        const orderA = orderMap.get(a.id) ?? 999;
        const orderB = orderMap.get(b.id) ?? 999;
        return orderA - orderB;
      });
      dispatch({ type: 'SET_KANTONG_LIST', payload: sorted });

      // 2. Sync sort_order & is_visible_home to Supabase
      const currentSession = sessionRef.current;
      if (currentSession?.user?.id) {
        try {
          await Promise.all(
            configs.map((c, index) =>
              supabase
                .from('pockets')
                .update({
                  sort_order: index + 1,
                  is_visible_home: c.visible ?? true,
                })
                .eq('id', c.id)
                .eq('user_id', currentSession.user.id)
            )
          );
        } catch (err) {
          console.error('Exception updating pocket order in Supabase:', err);
        }
      }
    },
    [],
  );

  const evaluateAndSyncAchievements = useCallback((nextState: AppState, notifyNew = true) => {
    const prevSet = new Set(nextState.unlockedAchievements || []);
    const updatedIds = evaluateAchievements(nextState);
    const newlyUnlocked = updatedIds.filter((id) => !prevSet.has(id));

    if (newlyUnlocked.length > 0 || updatedIds.length !== nextState.unlockedAchievements.length) {
      dispatch({ type: 'SET_UNLOCKED_ACHIEVEMENTS', payload: updatedIds });
      const userId = sessionRef.current?.user?.id;
      AsyncStorage.setItem(getAchievementsStorageKey(userId), JSON.stringify(updatedIds)).catch(() => {});

      if (notifyNew && newlyUnlocked.length > 0) {
        const firstBadge = ACHIEVEMENTS_CATALOG.find((b) => b.id === newlyUnlocked[0]);
        if (firstBadge) {
          const extra = newlyUnlocked.length > 1 ? ` (+${newlyUnlocked.length - 1} lainnya)` : '';
          showAlert({
            title: 'LENCANA BARU TERBUKA! ★',
            message: `Selamat! Kamu membuka "${firstBadge.title}" (+${firstBadge.xp} XP)${extra}!`,
          });
        }
      }
    }
  }, [showAlert]);

  const addTransaction = useCallback(
    async (payload: {
      type: TransactionType;
      amount: number;
      categoryId: string;
      categoryName: string;
      note: string;
      date?: string;
    }) => {
      const sanitizedAmount = Math.max(
        0,
        Math.min(100_000_000_000, Number.isFinite(payload.amount) ? Math.floor(payload.amount) : 0),
      );
      if (sanitizedAmount <= 0) return;

      const sanitizedNote = (payload.note || '').trim().slice(0, 200);
      const sanitizedCategoryName = (payload.categoryName || '').trim().slice(0, 50);

      const tempId = generateId();
      const txDate = payload.date || new Date().toISOString();
      const currentState = stateRef.current;
      const currentSession = sessionRef.current;

      // Check Daily Overspend Alarm BEFORE updating state
      if (payload.type === 'expense' && currentState.settings.dailyOverspendAlarm) {
        const remainingDays = getRemainingDaysToPayday(currentState.userProfile.paydayDate);
        const dailySisa = getDailySisa(currentState.userProfile.totalBalance, remainingDays);
        if (dailySisa > 0 && sanitizedAmount > dailySisa) {
          showAlert({
            title: 'AWAS! ALARM BOROS HARIAN ⚡',
            message: `Transaksi ${formatIDR(sanitizedAmount)} melebihi batas aman harianmu (${formatIDR(dailySisa)}). Tetap hemat ya!`,
          });
        }
      }

      // Calculate new balance
      const currentBalance = currentState.userProfile.totalBalance;
      const newBalance =
        payload.type === 'expense'
          ? Math.max(0, currentBalance - sanitizedAmount)
          : currentBalance + sanitizedAmount;

      // Optimistic in-memory update
      const tx: Transaction = {
        id: tempId,
        type: payload.type,
        amount: sanitizedAmount,
        categoryId: payload.categoryId,
        categoryName: sanitizedCategoryName,
        note: sanitizedNote,
        date: txDate,
      };

      dispatch({ type: 'ADD_TRANSACTION', payload: tx });

      // Smart Split Otomatis: alokasi 50% pemasukan ke kantong-kantong secara merata
      let updatedKantongList = currentState.kantongList.map((k) =>
        payload.type === 'expense' && k.id === payload.categoryId
          ? { ...k, spent: k.spent + sanitizedAmount }
          : k,
      );

      if (
        payload.type === 'income' &&
        currentState.settings.smartSplitEnabled &&
        currentState.kantongList.length > 0
      ) {
        const splitPool = Math.floor(sanitizedAmount * 0.5);
        const perPocket = Math.floor(splitPool / currentState.kantongList.length);
        if (perPocket > 0) {
          updatedKantongList = currentState.kantongList.map((k) => ({
            ...k,
            budget: k.budget + perPocket,
          }));
          dispatch({ type: 'SET_KANTONG_LIST', payload: updatedKantongList });

          if (currentSession?.user?.id) {
            Promise.all(
              updatedKantongList.map((k) =>
                isValidUUID(k.id)
                  ? supabase
                      .from('pockets')
                      .update({ budget: k.budget })
                      .eq('id', k.id)
                      .eq('user_id', currentSession.user.id)
                  : Promise.resolve(),
              ),
            ).catch(() => {});
          }
        }
      }

      // Evaluate achievements immediately against simulated next state
      const nextState: AppState = {
        ...currentState,
        userProfile: { ...currentState.userProfile, totalBalance: newBalance },
        kantongList: updatedKantongList,
        transactions: [tx, ...currentState.transactions],
      };
      evaluateAndSyncAchievements(nextState, true);

      const activeUserId = currentSession?.user?.id ?? cachedUserRef.current?.id;
      if (activeUserId) {
        // Resolve pocketId: must be a valid UUID in Supabase
        let resolvedPocketId: string | null = null;
        if (payload.type === 'expense') {
          const matchedPocket = currentState.kantongList.find(
            (k) =>
              k.id === payload.categoryId ||
              k.name.toLowerCase() === sanitizedCategoryName.toLowerCase(),
          );
          if (matchedPocket && isValidUUID(matchedPocket.id)) {
            resolvedPocketId = matchedPocket.id;
          } else if (isValidUUID(payload.categoryId)) {
            resolvedPocketId = payload.categoryId;
          }
        }

        const txPayload = {
          pocket_id: resolvedPocketId,
          category_name: sanitizedCategoryName,
          type: payload.type,
          amount: sanitizedAmount,
          note: sanitizedNote,
          date: txDate,
        };

        let txSynced = false;
        let profileSynced = false;

        if (isOnlineRef.current) {
          try {
            const { data: txData, error: txError } = await supabase
              .from('transactions')
              .insert({ user_id: activeUserId, ...txPayload })
              .select()
              .single();

            if (!txError && txData) {
              txSynced = true;
              dispatch({
                type: 'UPDATE_TRANSACTION_ID',
                payload: { oldId: tempId, newId: String(txData.id) },
              });
            }

            const { error: profError } = await supabase
              .from('profiles')
              .update({ total_balance: newBalance, updated_at: new Date().toISOString() })
              .eq('id', activeUserId);
            profileSynced = !profError;

            if (resolvedPocketId) {
              const target = currentState.kantongList.find((k) => k.id === resolvedPocketId);
              const newSpent = (target ? target.spent : 0) + payload.amount;
              await supabase
                .from('pockets')
                .update({ spent: newSpent })
                .eq('id', resolvedPocketId)
                .eq('user_id', activeUserId);
            }
          } catch (_) {}
        }

        if (!txSynced) {
          const q = await enqueueSyncOp({
            userId: activeUserId,
            entity: 'transaction',
            action: 'insert',
            payload: txPayload,
            localId: tempId,
          });
          setPendingSyncCount(q.length);
        }
        if (!profileSynced) {
          const q = await enqueueSyncOp({
            userId: activeUserId,
            entity: 'profile',
            action: 'upsert',
            payload: { total_balance: newBalance, updated_at: new Date().toISOString() },
          });
          setPendingSyncCount(q.length);
        }
      }
    },
    [evaluateAndSyncAchievements, showAlert],
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      const currentState = stateRef.current;
      const currentSession = sessionRef.current;
      const tx = currentState.transactions.find((t) => t.id === id);
      if (!tx) return;

      // Reverse balance
      let newBalance = currentState.userProfile.totalBalance;
      if (tx.type === 'expense') {
        newBalance = newBalance + tx.amount;
      } else {
        newBalance = Math.max(0, newBalance - tx.amount);
      }

      // Optimistic in-memory update
      dispatch({ type: 'DELETE_TRANSACTION', payload: id });

      if (currentSession?.user?.id) {
        try {
          // 1. Delete from transactions table
          const { error: delError } = await supabase
            .from('transactions')
            .delete()
            .eq('id', id)
            .eq('user_id', currentSession.user.id);

          if (delError) {
            console.error('Error deleting transaction in Supabase:', delError.message);
          }

          // 2. Reverse balance in profiles
          const { error: profError } = await supabase
            .from('profiles')
            .update({ total_balance: newBalance, updated_at: new Date().toISOString() })
            .eq('id', currentSession.user.id);

          if (profError) {
            console.error('Error updating balance in Supabase:', profError.message);
          }

          // 3. Reverse pocket spent if expense
          if (tx.type === 'expense' && tx.categoryId && tx.categoryId !== 'income') {
            const target = currentState.kantongList.find((k) => k.id === tx.categoryId);
            if (target) {
              const newSpent = Math.max(0, target.spent - tx.amount);
              await supabase
                .from('pockets')
                .update({ spent: newSpent })
                .eq('id', target.id)
                .eq('user_id', currentSession.user.id);
            }
          }
        } catch (err) {
          console.error('Exception deleting transaction in Supabase:', err);
        }
      }
    },
    [],
  );

  const addSavingsGoal = useCallback(
    async (goal: Omit<SavingsGoal, 'id' | 'currentAmount'>) => {
      const tempId = generateId();
      const sanitizedTitle = goal.title.trim().slice(0, 60);
      const sanitizedSubtitle = (goal.subtitle || 'Target Baru').trim().slice(0, 60);
      const sanitizedTarget = Math.max(
        1,
        Math.min(100_000_000_000, Number.isFinite(goal.targetAmount) ? Math.floor(goal.targetAmount) : 1),
      );
      const sanitizedDeadline = (goal.deadline || 'Des 2027').trim().slice(0, 30);

      const newGoal: SavingsGoal = {
        id: tempId,
        title: sanitizedTitle,
        subtitle: sanitizedSubtitle,
        targetAmount: sanitizedTarget,
        currentAmount: 0,
        deadline: sanitizedDeadline,
        iconName: goal.iconName || 'target',
        imageUri: goal.imageUri,
        createdAt: new Date().toISOString(),
      };

      dispatch({ type: 'ADD_SAVINGS_GOAL', payload: newGoal });

      const currentState = stateRef.current;
      evaluateAndSyncAchievements(
        { ...currentState, savingsGoals: [newGoal, ...currentState.savingsGoals] },
        true,
      );

      const activeUserId = sessionRef.current?.user?.id ?? cachedUserRef.current?.id;
      if (activeUserId) {
        const goalPayload = {
          title: sanitizedTitle,
          subtitle: sanitizedSubtitle,
          target_amount: sanitizedTarget,
          current_amount: 0,
          deadline: sanitizedDeadline,
          icon_name: newGoal.iconName,
        };
        let synced = false;
        if (isOnlineRef.current) {
          try {
            const { data, error } = await supabase
              .from('savings_goals')
              .insert({ user_id: activeUserId, ...goalPayload })
              .select()
              .single();

            if (!error && data) {
              synced = true;
              dispatch({
                type: 'UPDATE_SAVINGS_GOAL',
                payload: { id: tempId, updates: { id: String(data.id) } },
              });
            }
          } catch (_) {}
        }
        if (!synced) {
          const q = await enqueueSyncOp({
            userId: activeUserId,
            entity: 'savings_goal',
            action: 'insert',
            payload: goalPayload,
            localId: tempId,
          });
          setPendingSyncCount(q.length);
        }
      }
    },
    [evaluateAndSyncAchievements],
  );

  const contributeToGoal = useCallback(
    async (goalId: string, amount: number): Promise<{ success: boolean; message?: string }> => {
      const currentState = stateRef.current;
      const currentSession = sessionRef.current;
      const goal = currentState.savingsGoals.find((g) => g.id === goalId);
      if (!goal) {
        return { success: false, message: 'Target impian tidak ditemukan.' };
      }

      const remainingNeeded = Math.max(0, goal.targetAmount - goal.currentAmount);
      if (remainingNeeded <= 0) {
        return { success: false, message: 'Target impian ini sudah tercapai 100%!' };
      }

      const actualDeposit = Math.min(
        remainingNeeded,
        Math.max(0, Number.isFinite(amount) ? Math.floor(amount) : 0),
      );
      if (actualDeposit <= 0) {
        return { success: false, message: 'Nominal tabungan harus lebih dari Rp 0.' };
      }

      if (currentState.userProfile.totalBalance < actualDeposit) {
        return {
          success: false,
          message: `Saldo utama (${formatIDR(currentState.userProfile.totalBalance)}) tidak mencukupi untuk nabung ${formatIDR(actualDeposit)}.`,
        };
      }

      const newBalance = Math.max(0, currentState.userProfile.totalBalance - actualDeposit);
      const newCurrentAmount = Math.min(goal.targetAmount, goal.currentAmount + actualDeposit);

      dispatch({ type: 'CONTRIBUTE_SAVINGS_GOAL', payload: { id: goalId, amount: actualDeposit } });

      const nextGoals = currentState.savingsGoals.map((g) =>
        g.id === goalId ? { ...g, currentAmount: newCurrentAmount } : g,
      );
      evaluateAndSyncAchievements(
        {
          ...currentState,
          userProfile: { ...currentState.userProfile, totalBalance: newBalance },
          savingsGoals: nextGoals,
        },
        true,
      );

      if (currentSession?.user?.id) {
        try {
          await supabase
            .from('profiles')
            .update({ total_balance: newBalance, updated_at: new Date().toISOString() })
            .eq('id', currentSession.user.id);

          if (isValidUUID(goalId)) {
            await supabase
              .from('savings_goals')
              .update({ current_amount: newCurrentAmount })
              .eq('id', goalId)
              .eq('user_id', currentSession.user.id);
          }
        } catch (err) {
          console.warn('Exception updating goal contribution in Supabase:', err);
        }
      }

      return { success: true };
    },
    [evaluateAndSyncAchievements],
  );

  const deleteSavingsGoal = useCallback(async (goalId: string) => {
    dispatch({ type: 'DELETE_SAVINGS_GOAL', payload: goalId });
    const currentSession = sessionRef.current;
    if (currentSession?.user?.id && isValidUUID(goalId)) {
      try {
        await supabase
          .from('savings_goals')
          .delete()
          .eq('id', goalId)
          .eq('user_id', currentSession.user.id);
      } catch (err) {
        console.warn('Exception deleting savings_goal:', err);
      }
    }
  }, []);

  const updateSettings = useCallback(
    async (updates: Partial<AppSettings>) => {
      const nextSettings: AppSettings = {
        ...stateRef.current.settings,
        ...updates,
      };
      dispatch({ type: 'UPDATE_SETTINGS', payload: updates });
      try {
        await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(nextSettings));
      } catch (_) {}

      evaluateAndSyncAchievements(
        { ...stateRef.current, settings: nextSettings },
        true,
      );
    },
    [evaluateAndSyncAchievements],
  );

  const resetAllData = useCallback(async () => {
    const currentSession = sessionRef.current;
    try {
      if (currentSession?.user?.id) {
        // 1. Delete all transactions
        await supabase
          .from('transactions')
          .delete()
          .eq('user_id', currentSession.user.id);

        // 2. Delete all savings_goals (graceful)
        await supabase
          .from('savings_goals')
          .delete()
          .eq('user_id', currentSession.user.id);

        // 3. Reset pockets budget & spent to 0
        await supabase
          .from('pockets')
          .update({ budget: 0, spent: 0 })
          .eq('user_id', currentSession.user.id);

        // 4. Reset total_balance to 0 in profile
        await supabase
          .from('profiles')
          .update({ total_balance: 0, updated_at: new Date().toISOString() })
          .eq('id', currentSession.user.id);

        // Remove user caches
        await AsyncStorage.removeItem(getUserStorageKey(currentSession.user.id));
        await AsyncStorage.removeItem(getAchievementsStorageKey(currentSession.user.id));
      }

      dispatch({ type: 'RESET_DATA' });
    } catch (error) {
      console.error('Error resetting data in Supabase:', error);
      dispatch({ type: 'RESET_DATA' });
    }
  }, []);

  const refreshData = useCallback(async () => {
    const currentSession = sessionRef.current;
    if (currentSession?.user?.id) {
      await fetchSupabaseData(currentSession.user.id);
    }
  }, [fetchSupabaseData]);

  return (
    <AppContext.Provider
      value={{
        state,
        isLoaded,
        session,
        isAuthenticated: Boolean(session || cachedUser),
        isOnline,
        isSyncing,
        pendingSyncCount,
        flushSyncQueue,
        user: session?.user || null,
        updateUserProfile,
        addKantong,
        updateKantong,
        deleteKantong,
        updatePocketsOrder,
        addTransaction,
        deleteTransaction,
        addSavingsGoal,
        contributeToGoal,
        deleteSavingsGoal,
        updateSettings,
        hasPin,
        savePin,
        verifyPin,
        removePin,
        resetAllData,
        refreshData,
        showAlert,
        activeTheme,
        availableThemes,
        setActiveTheme,
        installNewTheme,
      }}
    >
      {children}
      <BrutalAlertModal
        visible={Boolean(alertOptions)}
        title={alertOptions?.title ?? ''}
        message={alertOptions?.message}
        confirmText={alertOptions?.confirmText}
        cancelText={alertOptions?.cancelText}
        onConfirm={alertOptions?.onConfirm}
        onCancel={alertOptions?.onCancel}
        isDestructive={alertOptions?.isDestructive}
        actions={alertOptions?.actions}
        onClose={closeAlert}
      />
    </AppContext.Provider>
  );
}

// ─── Hooks ────────────────────────────────────────────────────
export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return ctx;
}

export function useAlert(): { showAlert: (options: BrutalAlertOptions) => void } {
  const { showAlert } = useAppContext();
  return { showAlert };
}

export function useAppTheme() {
  const { activeTheme, availableThemes, setActiveTheme, installNewTheme } = useAppContext();
  return {
    activeTheme,
    colors: activeTheme.colors,
    availableThemes,
    setActiveTheme,
    installNewTheme,
  };
}
