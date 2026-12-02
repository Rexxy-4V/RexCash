// ============================================================
// RexCash — Finance utility functions
// ============================================================
import type { Transaction, KantongItem } from '../types';

/** Format a number to Indonesian Rupiah style: "Rp 2.450.000" */
export function formatIDR(amount: number): string {
  if (isNaN(amount)) return 'Rp 0';
  const abs = Math.abs(Math.round(amount));
  const formatted = abs.toLocaleString('id-ID');
  return `Rp ${formatted}`;
}

/** Format without "Rp " prefix: "2.450.000" */
export function formatIDRCompact(amount: number): string {
  if (isNaN(amount)) return '0';
  const abs = Math.abs(Math.round(amount));
  return abs.toLocaleString('id-ID');
}

/**
 * Returns remaining days until the next payday.
 * If today IS payday, returns 0. If payday already passed this month,
 * wraps to next month.
 */
export function getRemainingDaysToPayday(paydayDate: number): number {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const day = today.getDate();

  let targetDay = paydayDate;
  // Clamp to last day of month if paydayDate > days in month
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  targetDay = Math.min(paydayDate, daysInMonth);

  if (day <= targetDay) {
    return targetDay - day;
  }

  // Payday passed this month → compute for next month
  const nextMonth = new Date(year, month + 1, 1);
  const daysInNextMonth = new Date(year, month + 2, 0).getDate();
  const nextTargetDay = Math.min(paydayDate, daysInNextMonth);
  const nextPayday = new Date(nextMonth.getFullYear(), nextMonth.getMonth(), nextTargetDay);
  const diff = Math.ceil(
    (nextPayday.getTime() - today.setHours(0, 0, 0, 0)) / (1000 * 60 * 60 * 24),
  );
  return Math.max(0, diff);
}

/** Calculate how much per day the user can spend to last until payday */
export function getDailySisa(totalBalance: number, remainingDays: number): number {
  if (remainingDays <= 0) return totalBalance;
  return Math.max(0, Math.floor(totalBalance / remainingDays));
}

/** Progress percentage of budget used (0-100) */
export function getProgressPercent(budget: number, spent: number): number {
  if (budget <= 0) return spent > 0 ? 100 : 0;
  const pct = Math.round((spent / budget) * 100);
  return Math.min(100, Math.max(0, pct));
}

/** Remaining percentage of budget */
export function getRemainingPercent(budget: number, spent: number): number {
  if (budget <= 0) return spent > 0 ? 0 : 100;
  return 100 - getProgressPercent(budget, spent);
}

/** Progress bar fill style based on % remaining */
export function getProgressFill(
  remainingPercent: number,
): 'black' | 'secondary' | 'alert' | 'hatch' | 'stipple' | 'twoTone' {
  if (remainingPercent <= 20) return 'alert';
  if (remainingPercent <= 40) return 'hatch';
  if (remainingPercent <= 60) return 'stipple';
  return 'black';
}

/** Human-readable status label: "AMAN (56%)", "KRITIS! (24%)" */
export function getStatusLabel(remainingPercent: number): string {
  if (remainingPercent <= 10) return `HABIS! (${remainingPercent}%)`;
  if (remainingPercent <= 25) return `KRITIS! (${remainingPercent}%)`;
  if (remainingPercent <= 50) return `AWAS! (${remainingPercent}%)`;
  return `AMAN (${remainingPercent}%)`;
}

/** Short status word for badge */
export function getStatusWord(remainingPercent: number): string {
  if (remainingPercent <= 10) return 'HABIS';
  if (remainingPercent <= 25) return 'KRITIS';
  if (remainingPercent <= 50) return 'AWAS';
  return 'AMAN';
}

export interface GroupedTransactions {
  dateLabel: string;
  isoDate: string;
  transactions: Transaction[];
}

/** Returns today's ISO date string "YYYY-MM-DD" */
export function getTodayISO(): string {
  const d = new Date();
  return d.toISOString().split('T')[0];
}

/** Returns a readable date label: "HARI INI", "KEMARIN", "16 NOV 2026" */
export function getDateLabel(isoDate: string): string {
  const today = getTodayISO();
  if (isoDate === today) return 'HARI INI';

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayISO = yesterday.toISOString().split('T')[0];
  if (isoDate === yesterdayISO) return 'KEMARIN';

  const d = new Date(isoDate + 'T00:00:00');
  const monthNames = [
    'JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN',
    'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES',
  ];
  return `${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;
}

/** Group transactions by date, sorted descending (newest first) */
export function groupTransactionsByDate(transactions: Transaction[]): GroupedTransactions[] {
  const groups: Record<string, Transaction[]> = {};

  for (const tx of transactions) {
    const dateKey = tx.date.split('T')[0];
    if (!groups[dateKey]) groups[dateKey] = [];
    groups[dateKey].push(tx);
  }

  return Object.entries(groups)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([isoDate, txs]) => ({
      dateLabel: getDateLabel(isoDate),
      isoDate,
      transactions: txs.sort((a, b) => b.date.localeCompare(a.date)),
    }));
}

/** Payday bar progress: fraction of month that has passed toward payday */
export function getPaydayBarProgress(paydayDate: number): number {
  const today = new Date();
  const day = today.getDate();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const target = Math.min(paydayDate, daysInMonth);
  if (day >= target) return 100;
  return Math.round((day / target) * 100);
}

/** Day of week in Indonesian */
export function getTodayDayName(): string {
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  return days[new Date().getDay()];
}

/** Month name in Indonesian */
export function getMonthName(monthIndex: number): string {
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  return months[monthIndex];
}

/** Format today's date in Indonesian: "Rabu, 18 November 2026" */
export function formatTodayDate(): string {
  const d = new Date();
  return `${getTodayDayName()}, ${d.getDate()} ${getMonthName(d.getMonth())}`;
}

/** Total expense for the current month from a transaction list */
export function getMonthlyExpenseTotal(transactions: Transaction[]): number {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const prefix = `${yyyy}-${mm}`;
  return transactions
    .filter((tx) => tx.type === 'expense' && tx.date.startsWith(prefix))
    .reduce((sum, tx) => sum + tx.amount, 0);
}

/** Find a kantong by id */
export function findKantong(list: KantongItem[], id: string): KantongItem | undefined {
  return list.find((k) => k.id === id);
}

/** Generate a simple unique id */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
