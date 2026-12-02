// ============================================================
// RexCash — Shared TypeScript types
// ============================================================

export interface UserProfile {
  name: string;
  avatar: string; // first initial, e.g. "R"
  avatarUri?: string | null;
  paydayDate: number; // 1-31
  dailyLimit: number; // in IDR (not used for display, computed from balance)
  totalBalance: number; // current main balance in IDR
}

export interface KantongItem {
  id: string;
  name: string;
  iconName: string; // lucide icon name string
  budget: number; // total monthly budget in IDR
  spent: number; // amount spent so far in IDR
}

export type TransactionType = 'expense' | 'income';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number; // in IDR, always positive
  categoryId: string; // matches KantongItem.id (or 'income' for pemasukan)
  categoryName: string;
  note: string;
  date: string; // ISO 8601 date string
}

export interface SavingsGoal {
  id: string;
  title: string;
  subtitle: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string; // e.g. "Des 2027"
  iconName: 'shield' | 'laptop' | 'plane' | 'target';
  imageUri?: string;
  createdAt?: string;
}

export type AchievementCategory = 'Hemat' | 'Boros' | 'Unik';

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  xp: number;
  icon: 'payments' | 'swords' | 'coffee' | 'shield';
  tilt: string;
}

export interface AppSettings {
  pinLockEnabled: boolean;
  smartSplitEnabled: boolean;
  dailyOverspendAlarm: boolean;
}

export interface AppState {
  userProfile: UserProfile;
  kantongList: KantongItem[];
  transactions: Transaction[];
  savingsGoals: SavingsGoal[];
  unlockedAchievements: string[];
  settings: AppSettings;
}
