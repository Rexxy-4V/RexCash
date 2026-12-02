// ============================================================
// RexCash — Offline-First Sync Queue & Cached User Storage
// ============================================================
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isValidUUID = (str?: string | null): boolean => Boolean(str && UUID_REGEX.test(str));

export const CACHED_USER_STORAGE_KEY = '@rexcash_cached_user';
export const SYNC_QUEUE_STORAGE_KEY = '@rexcash_sync_queue';

export interface CachedUserSnapshot {
  id: string;
  email?: string;
  cachedAt: string;
}

export type SyncEntity = 'profile' | 'pocket' | 'transaction' | 'savings_goal';
export type SyncAction = 'upsert' | 'insert' | 'update' | 'delete';

export interface SyncOperation {
  id: string;
  userId: string;
  entity: SyncEntity;
  action: SyncAction;
  payload: Record<string, any>;
  localId?: string;
  timestamp: string;
}

export async function saveCachedUser(user: CachedUserSnapshot | null): Promise<void> {
  try {
    if (!user) {
      await AsyncStorage.removeItem(CACHED_USER_STORAGE_KEY);
    } else {
      await AsyncStorage.setItem(CACHED_USER_STORAGE_KEY, JSON.stringify(user));
    }
  } catch (_) {}
}

export async function loadCachedUser(): Promise<CachedUserSnapshot | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHED_USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedUserSnapshot;
    if (parsed && typeof parsed.id === 'string' && parsed.id.length > 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export async function loadSyncQueue(): Promise<SyncOperation[]> {
  try {
    const raw = await AsyncStorage.getItem(SYNC_QUEUE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SyncOperation[]) : [];
  } catch {
    return [];
  }
}

export async function saveSyncQueue(queue: SyncOperation[]): Promise<void> {
  try {
    await AsyncStorage.setItem(SYNC_QUEUE_STORAGE_KEY, JSON.stringify(queue));
  } catch (_) {}
}

export async function enqueueSyncOp(
  op: Omit<SyncOperation, 'id' | 'timestamp'>,
): Promise<SyncOperation[]> {
  const current = await loadSyncQueue();
  const nextOp: SyncOperation = {
    ...op,
    id: `sync_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };
  const updated = [...current, nextOp];
  await saveSyncQueue(updated);
  return updated;
}

export async function clearSyncQueue(): Promise<void> {
  try {
    await AsyncStorage.removeItem(SYNC_QUEUE_STORAGE_KEY);
  } catch (_) {}
}

export async function executeSyncOperation(op: SyncOperation): Promise<boolean> {
  try {
    const { userId, entity, action, payload } = op;
    if (entity === 'profile' && action === 'upsert') {
      const { error } = await supabase.from('profiles').upsert({ id: userId, ...payload });
      return !error;
    }
    if (entity === 'pocket') {
      if (action === 'insert') {
        const { error } = await supabase.from('pockets').insert({ user_id: userId, ...payload });
        return !error;
      }
      if (action === 'update') {
        const { id, ...rest } = payload;
        if (!isValidUUID(id)) return true;
        const { error } = await supabase.from('pockets').update(rest).eq('id', id).eq('user_id', userId);
        return !error;
      }
      if (action === 'delete') {
        const { id } = payload;
        if (!isValidUUID(id)) return true;
        const { error } = await supabase.from('pockets').delete().eq('id', id).eq('user_id', userId);
        return !error;
      }
    }
    if (entity === 'transaction') {
      if (action === 'insert') {
        const { error } = await supabase.from('transactions').insert({ user_id: userId, ...payload });
        return !error;
      }
      if (action === 'delete') {
        const { id } = payload;
        if (!isValidUUID(id)) return true;
        const { error } = await supabase.from('transactions').delete().eq('id', id).eq('user_id', userId);
        return !error;
      }
    }
    if (entity === 'savings_goal') {
      if (action === 'insert') {
        const { error } = await supabase.from('savings_goals').insert({ user_id: userId, ...payload });
        return !error;
      }
      if (action === 'update') {
        const { id, ...rest } = payload;
        if (!isValidUUID(id)) return true;
        const { error } = await supabase.from('savings_goals').update(rest).eq('id', id).eq('user_id', userId);
        return !error;
      }
      if (action === 'delete') {
        const { id } = payload;
        if (!isValidUUID(id)) return true;
        const { error } = await supabase.from('savings_goals').delete().eq('id', id).eq('user_id', userId);
        return !error;
      }
    }
    return true;
  } catch {
    return false;
  }
}
