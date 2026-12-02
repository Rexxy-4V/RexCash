// ============================================================
// RexCash — 50 Manga Achievement Badges & Rank Calculator
// ============================================================
import type { AchievementDefinition, AppState } from '../types';

export const ACHIEVEMENTS_CATALOG: AchievementDefinition[] = [
  // ─── KATEGORI: HEMAT (20 Lencana) ───────────────────────────
  {
    id: 'hem-1',
    title: 'Langkah Pertama',
    description: 'Catat transaksi pertamamu di RexCash.',
    category: 'Hemat',
    xp: 100,
    icon: 'payments',
    tilt: '2deg',
  },
  {
    id: 'hem-2',
    title: 'Tuan Muda Irit',
    description: 'Catat minimal 5 transaksi pengeluaran hemat di bawah Rp 50rb.',
    category: 'Hemat',
    xp: 150,
    icon: 'payments',
    tilt: '-2deg',
  },
  {
    id: 'hem-3',
    title: 'Samurai Hemat',
    description: 'Miliki sisa total budget kantong lebih dari 60%.',
    category: 'Hemat',
    xp: 250,
    icon: 'swords',
    tilt: '3deg',
  },
  {
    id: 'hem-4',
    title: 'Anti Tanggal Tua',
    description: 'Pertahankan saldo utama minimal Rp 500.000.',
    category: 'Hemat',
    xp: 300,
    icon: 'shield',
    tilt: '-3deg',
  },
  {
    id: 'hem-5',
    title: 'Naga Tabungan',
    description: 'Selesaikan 1 Target Impian hingga mencapai 100%.',
    category: 'Hemat',
    xp: 500,
    icon: 'swords',
    tilt: '2deg',
  },
  {
    id: 'hem-6',
    title: 'Pemburu Receh',
    description: 'Catat pengeluaran mikro di bawah Rp 10.000.',
    category: 'Hemat',
    xp: 100,
    icon: 'payments',
    tilt: '-1deg',
  },
  {
    id: 'hem-7',
    title: 'Jutawan Muda',
    description: 'Kumpulkan saldo utama mencapai Rp 1.000.000.',
    category: 'Hemat',
    xp: 300,
    icon: 'shield',
    tilt: '2deg',
  },
  {
    id: 'hem-8',
    title: 'Kapten Brankas',
    description: 'Kumpulkan saldo utama mencapai Rp 5.000.000.',
    category: 'Hemat',
    xp: 600,
    icon: 'shield',
    tilt: '-2deg',
  },
  {
    id: 'hem-9',
    title: 'Shogun Saldo',
    description: 'Kumpulkan saldo utama mencapai Rp 10.000.000.',
    category: 'Hemat',
    xp: 1000,
    icon: 'swords',
    tilt: '3deg',
  },
  {
    id: 'hem-10',
    title: 'Penabung Awal',
    description: 'Lakukan setor tabungan pertamamu ke Target Impian.',
    category: 'Hemat',
    xp: 150,
    icon: 'payments',
    tilt: '-2deg',
  },
  {
    id: 'hem-11',
    title: 'Setengah Jalan',
    description: 'Capai progres minimal 50% pada salah satu Target Impian.',
    category: 'Hemat',
    xp: 250,
    icon: 'shield',
    tilt: '2deg',
  },
  {
    id: 'hem-12',
    title: 'Kolektor Pemasukan',
    description: 'Catat minimal 3 kali transaksi pemasukan / Top Up.',
    category: 'Hemat',
    xp: 200,
    icon: 'payments',
    tilt: '-3deg',
  },
  {
    id: 'hem-13',
    title: 'Pawang Budget',
    description: 'Atur anggaran lebih dari Rp 0 pada minimal 3 kantong.',
    category: 'Hemat',
    xp: 200,
    icon: 'shield',
    tilt: '2deg',
  },
  {
    id: 'hem-14',
    title: 'Anti Bocor Halus',
    description: 'Catat 10 transaksi tanpa satu pun kantong yang overbudget.',
    category: 'Hemat',
    xp: 350,
    icon: 'shield',
    tilt: '-2deg',
  },
  {
    id: 'hem-15',
    title: 'Ksatria Gajian',
    description: 'Catat pemasukan di atas Rp 2.000.000 dalam satu transaksi.',
    category: 'Hemat',
    xp: 300,
    icon: 'swords',
    tilt: '3deg',
  },
  {
    id: 'hem-16',
    title: 'Master Disiplin',
    description: 'Catat minimal 20 transaksi di buku catatan RexCash.',
    category: 'Hemat',
    xp: 400,
    icon: 'swords',
    tilt: '-1deg',
  },
  {
    id: 'hem-17',
    title: 'Tabungan Gunung',
    description: 'Total tabungan di seluruh Target Impian mencapai Rp 5.000.000.',
    category: 'Hemat',
    xp: 700,
    icon: 'shield',
    tilt: '2deg',
  },
  {
    id: 'hem-18',
    title: 'Ninja Cuan',
    description: 'Total seluruh pemasukan tercatat menembus Rp 15.000.000.',
    category: 'Hemat',
    xp: 800,
    icon: 'swords',
    tilt: '-2deg',
  },
  {
    id: 'hem-19',
    title: 'Hemat Tanpa Drama',
    description: 'Aktifkan Alarm Boros Harian dan Smart Split Otomatis.',
    category: 'Hemat',
    xp: 150,
    icon: 'shield',
    tilt: '1deg',
  },
  {
    id: 'hem-20',
    title: 'Dewa Keuangan',
    description: 'Capai 50 transaksi tercatat dengan saldo tetap positif.',
    category: 'Hemat',
    xp: 1200,
    icon: 'swords',
    tilt: '-3deg',
  },

  // ─── KATEGORI: BOROS (12 Lencana) ───────────────────────────
  {
    id: 'bor-1',
    title: 'Sultan Malam',
    description: 'Catat transaksi pengeluaran di atas jam 22.00 malam.',
    category: 'Boros',
    xp: 200,
    icon: 'payments',
    tilt: '2deg',
  },
  {
    id: 'bor-2',
    title: 'Raja Jajan',
    description: 'Catat 3 transaksi di kategori Jajan atau Kopi.',
    category: 'Boros',
    xp: 150,
    icon: 'coffee',
    tilt: '-2deg',
  },
  {
    id: 'bor-3',
    title: 'Dompet Teriak!',
    description: 'Catat satu transaksi pengeluaran di atas Rp 500.000.',
    category: 'Boros',
    xp: 200,
    icon: 'swords',
    tilt: '3deg',
  },
  {
    id: 'bor-4',
    title: 'Sultan Sekejap',
    description: 'Catat satu transaksi pengeluaran di atas Rp 1.000.000.',
    category: 'Boros',
    xp: 350,
    icon: 'payments',
    tilt: '-3deg',
  },
  {
    id: 'bor-5',
    title: 'Pecinta Kuliner',
    description: 'Catat minimal 5 transaksi di kantong Makan.',
    category: 'Boros',
    xp: 150,
    icon: 'coffee',
    tilt: '2deg',
  },
  {
    id: 'bor-6',
    title: 'Overlimit Alert!',
    description: 'Pengeluaran pada salah satu kantong melewati 100% budget.',
    category: 'Boros',
    xp: 200,
    icon: 'shield',
    tilt: '-2deg',
  },
  {
    id: 'bor-7',
    title: 'Pengelana Jalanan',
    description: 'Catat minimal 5 transaksi di kantong Transport.',
    category: 'Boros',
    xp: 150,
    icon: 'payments',
    tilt: '1deg',
  },
  {
    id: 'bor-8',
    title: 'Belanja Kilat',
    description: 'Catat minimal 3 transaksi pengeluaran dalam satu hari.',
    category: 'Boros',
    xp: 250,
    icon: 'swords',
    tilt: '-2deg',
  },
  {
    id: 'bor-9',
    title: 'Saldo Kritis!',
    description: 'Saldo utama turun hingga di bawah Rp 50.000 setelah belanja.',
    category: 'Boros',
    xp: 200,
    icon: 'shield',
    tilt: '3deg',
  },
  {
    id: 'bor-10',
    title: 'Kafein Overdose',
    description: 'Habiskan lebih dari Rp 200.000 untuk Jajan / Kopi.',
    category: 'Boros',
    xp: 250,
    icon: 'coffee',
    tilt: '-1deg',
  },
  {
    id: 'bor-11',
    title: 'Sultan Akhir Pekan',
    description: 'Catat transaksi pengeluaran di hari Sabtu atau Minggu.',
    category: 'Boros',
    xp: 150,
    icon: 'payments',
    tilt: '2deg',
  },
  {
    id: 'bor-12',
    title: 'Pembayar Tagihan Setia',
    description: 'Catat minimal 3 transaksi di kantong Tagihan.',
    category: 'Boros',
    xp: 200,
    icon: 'shield',
    tilt: '-3deg',
  },

  // ─── KATEGORI: UNIK (18 Lencana) ────────────────────────────
  {
    id: 'uni-1',
    title: 'Raja Kopi Sachet',
    description: 'Catat transaksi dengan kata "kopi" di catatan.',
    category: 'Unik',
    xp: 100,
    icon: 'coffee',
    tilt: '2deg',
  },
  {
    id: 'uni-2',
    title: 'Tuan Kantong',
    description: 'Miliki minimal 6 kantong pos alokasi budget aktif.',
    category: 'Unik',
    xp: 200,
    icon: 'shield',
    tilt: '-2deg',
  },
  {
    id: 'uni-3',
    title: 'Guru Finansial',
    description: 'Catat transaksi di minimal 7 hari kalender berbeda.',
    category: 'Unik',
    xp: 500,
    icon: 'swords',
    tilt: '3deg',
  },
  {
    id: 'uni-4',
    title: 'Pemburu Pagi',
    description: 'Catat transaksi sebelum jam 08.00 pagi.',
    category: 'Unik',
    xp: 150,
    icon: 'coffee',
    tilt: '-3deg',
  },
  {
    id: 'uni-5',
    title: 'Penjelajah Impian',
    description: 'Buat minimal 3 Target Impian di halaman Target Impian.',
    category: 'Unik',
    xp: 200,
    icon: 'shield',
    tilt: '2deg',
  },
  {
    id: 'uni-6',
    title: 'Arsitek Kantong',
    description: 'Buat minimal 1 kantong kustom baru di luar template awal.',
    category: 'Unik',
    xp: 150,
    icon: 'payments',
    tilt: '-1deg',
  },
  {
    id: 'uni-7',
    title: 'Pencatat Rapi',
    description: 'Tulis catatan transaksi sepanjang minimal 15 karakter.',
    category: 'Unik',
    xp: 100,
    icon: 'payments',
    tilt: '2deg',
  },
  {
    id: 'uni-8',
    title: 'Identitas Pahlawan',
    description: 'Ubah nama profilmu dari default REX menjadi namamu sendiri.',
    category: 'Unik',
    xp: 100,
    icon: 'shield',
    tilt: '-2deg',
  },
  {
    id: 'uni-9',
    title: 'Pasang Foto Kece',
    description: 'Unggah foto avatar profil kustom di halaman Akun.',
    category: 'Unik',
    xp: 150,
    icon: 'shield',
    tilt: '3deg',
  },
  {
    id: 'uni-10',
    title: 'Angka Cantik',
    description: 'Catat transaksi dengan nominal kelipatan pas Rp 100.000.',
    category: 'Unik',
    xp: 150,
    icon: 'payments',
    tilt: '-2deg',
  },
  {
    id: 'uni-11',
    title: 'Pecinta Bakso & Mie',
    description: 'Catat transaksi dengan kata "bakso" atau "mie" di catatan.',
    category: 'Unik',
    xp: 120,
    icon: 'coffee',
    tilt: '1deg',
  },
  {
    id: 'uni-12',
    title: 'Mode Ninja PIN',
    description: 'Aktifkan fitur Kunci Aplikasi (PIN 4 Digit) di Pengaturan.',
    category: 'Unik',
    xp: 150,
    icon: 'shield',
    tilt: '-2deg',
  },
  {
    id: 'uni-13',
    title: 'Smart Splitter',
    description: 'Aktifkan fitur Smart Split Otomatis di Pengaturan.',
    category: 'Unik',
    xp: 150,
    icon: 'swords',
    tilt: '2deg',
  },
  {
    id: 'uni-14',
    title: 'Kolektor 10 Lencana',
    description: 'Buka minimal 10 lencana achievement di RexCash.',
    category: 'Unik',
    xp: 400,
    icon: 'swords',
    tilt: '-3deg',
  },
  {
    id: 'uni-15',
    title: 'Kolektor 25 Lencana',
    description: 'Buka setengah koleksi (25 lencana) di RexCash.',
    category: 'Unik',
    xp: 800,
    icon: 'swords',
    tilt: '2deg',
  },
  {
    id: 'uni-16',
    title: 'Atur Tanggal Gajian',
    description: 'Sesuaikan tanggal gajian pribadimu selain tanggal 25.',
    category: 'Unik',
    xp: 100,
    icon: 'shield',
    tilt: '-1deg',
  },
  {
    id: 'uni-17',
    title: 'Seimbang Sempurna',
    description: 'Miliki minimal 1 transaksi pemasukan dan 1 pengeluaran.',
    category: 'Unik',
    xp: 150,
    icon: 'payments',
    tilt: '2deg',
  },
  {
    id: 'uni-18',
    title: 'Legenda Manga RexCash',
    description: 'Kumpulkan total 5.000 XP dari pencapaianmu.',
    category: 'Unik',
    xp: 1500,
    icon: 'swords',
    tilt: '-2deg',
  },
];

export interface RankInfo {
  level: number;
  rankTitle: string;
  nextRankTitle: string;
  totalXp: number;
  currentLevelFloorXp: number;
  nextLevelTargetXp: number;
  progressPercent: number;
}

const RANK_TIERS = [
  { level: 1, minXp: 0, title: 'Warga Baru' },
  { level: 2, minXp: 300, title: 'Pemula Irit' },
  { level: 3, minXp: 800, title: 'Pejuang Hemat' },
  { level: 4, minXp: 2000, title: 'Samurai Saldo' },
  { level: 5, minXp: 4000, title: 'Sensei Cuan' },
  { level: 6, minXp: 7000, title: 'Shogun Finansial' },
  { level: 7, minXp: 11000, title: 'Dewa Tabungan' },
];

export function calculateRankInfo(unlockedIds: string[]): RankInfo {
  const unlockedSet = new Set(unlockedIds);
  const totalXp = ACHIEVEMENTS_CATALOG.reduce(
    (sum, badge) => (unlockedSet.has(badge.id) ? sum + badge.xp : sum),
    0,
  );

  let currentTier = RANK_TIERS[0];
  let nextTier = RANK_TIERS[1];

  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (totalXp >= RANK_TIERS[i].minXp) {
      currentTier = RANK_TIERS[i];
      nextTier = RANK_TIERS[i + 1] ?? RANK_TIERS[i];
    }
  }

  const isMax = currentTier.level === nextTier.level;
  const span = Math.max(1, nextTier.minXp - currentTier.minXp);
  const progressPercent = isMax
    ? 100
    : Math.min(100, Math.round(((totalXp - currentTier.minXp) / span) * 100));

  return {
    level: currentTier.level,
    rankTitle: currentTier.title,
    nextRankTitle: isMax ? 'MAX RANK' : nextTier.title,
    totalXp,
    currentLevelFloorXp: currentTier.minXp,
    nextLevelTargetXp: nextTier.minXp,
    progressPercent,
  };
}

/**
 * Evaluates current AppState against all 50 achievement criteria.
 * Preserves previously unlocked achievements and returns the updated list of unlocked IDs.
 */
export function evaluateAchievements(state: AppState): string[] {
  const unlocked = new Set<string>(state.unlockedAchievements || []);
  const { userProfile, kantongList, transactions, savingsGoals, settings } = state;

  const expenses = transactions.filter((t) => t.type === 'expense');
  const incomes = transactions.filter((t) => t.type === 'income');
  const totalIncome = incomes.reduce((s, t) => s + t.amount, 0);
  const totalGoalSaved = savingsGoals.reduce((s, g) => s + g.currentAmount, 0);
  const totalPocketBudget = kantongList.reduce((s, k) => s + k.budget, 0);
  const totalPocketSpent = kantongList.reduce((s, k) => s + k.spent, 0);

  // Day grouping
  const dayCounts = new Map<string, number>();
  const uniqueDays = new Set<string>();
  for (const tx of transactions) {
    const dayKey = (tx.date || '').slice(0, 10);
    if (dayKey) {
      uniqueDays.add(dayKey);
      if (tx.type === 'expense') {
        dayCounts.set(dayKey, (dayCounts.get(dayKey) || 0) + 1);
      }
    }
  }

  // ── Hemat Checks ──
  if (transactions.length >= 1) unlocked.add('hem-1');
  if (expenses.filter((t) => t.amount <= 50_000).length >= 5) unlocked.add('hem-2');
  if (totalPocketBudget > 0 && (totalPocketBudget - totalPocketSpent) / totalPocketBudget >= 0.6) {
    unlocked.add('hem-3');
  }
  if (userProfile.totalBalance >= 500_000) unlocked.add('hem-4');
  if (savingsGoals.some((g) => g.targetAmount > 0 && g.currentAmount >= g.targetAmount)) {
    unlocked.add('hem-5');
  }
  if (expenses.some((t) => t.amount < 10_000)) unlocked.add('hem-6');
  if (userProfile.totalBalance >= 1_000_000) unlocked.add('hem-7');
  if (userProfile.totalBalance >= 5_000_000) unlocked.add('hem-8');
  if (userProfile.totalBalance >= 10_000_000) unlocked.add('hem-9');
  if (savingsGoals.some((g) => g.currentAmount > 0)) unlocked.add('hem-10');
  if (savingsGoals.some((g) => g.targetAmount > 0 && g.currentAmount / g.targetAmount >= 0.5)) {
    unlocked.add('hem-11');
  }
  if (incomes.length >= 3) unlocked.add('hem-12');
  if (kantongList.filter((k) => k.budget > 0).length >= 3) unlocked.add('hem-13');
  if (
    transactions.length >= 10 &&
    kantongList.every((k) => k.budget === 0 || k.spent <= k.budget)
  ) {
    unlocked.add('hem-14');
  }
  if (incomes.some((t) => t.amount >= 2_000_000)) unlocked.add('hem-15');
  if (transactions.length >= 20) unlocked.add('hem-16');
  if (totalGoalSaved >= 5_000_000) unlocked.add('hem-17');
  if (totalIncome >= 15_000_000) unlocked.add('hem-18');
  if (settings.dailyOverspendAlarm && settings.smartSplitEnabled) unlocked.add('hem-19');
  if (transactions.length >= 50 && userProfile.totalBalance > 0) unlocked.add('hem-20');

  // ── Boros Checks ──
  if (
    expenses.some((t) => {
      const hr = new Date(t.date).getHours();
      return hr >= 22 || hr < 4;
    })
  ) {
    unlocked.add('bor-1');
  }
  const jajanTx = expenses.filter(
    (t) =>
      t.categoryName.toLowerCase().includes('jajan') ||
      t.categoryName.toLowerCase().includes('kopi'),
  );
  if (jajanTx.length >= 3) unlocked.add('bor-2');
  if (expenses.some((t) => t.amount >= 500_000)) unlocked.add('bor-3');
  if (expenses.some((t) => t.amount >= 1_000_000)) unlocked.add('bor-4');
  if (expenses.filter((t) => t.categoryName.toLowerCase().includes('makan')).length >= 5) {
    unlocked.add('bor-5');
  }
  if (kantongList.some((k) => k.budget > 0 && k.spent > k.budget)) unlocked.add('bor-6');
  if (expenses.filter((t) => t.categoryName.toLowerCase().includes('transport')).length >= 5) {
    unlocked.add('bor-7');
  }
  if (Array.from(dayCounts.values()).some((c) => c >= 3)) unlocked.add('bor-8');
  if (expenses.length >= 1 && userProfile.totalBalance < 50_000) unlocked.add('bor-9');
  if (jajanTx.reduce((s, t) => s + t.amount, 0) >= 200_000) unlocked.add('bor-10');
  if (
    expenses.some((t) => {
      const day = new Date(t.date).getDay();
      return day === 0 || day === 6;
    })
  ) {
    unlocked.add('bor-11');
  }
  if (expenses.filter((t) => t.categoryName.toLowerCase().includes('tagihan')).length >= 3) {
    unlocked.add('bor-12');
  }

  // ── Unik Checks ──
  if (transactions.some((t) => t.note.toLowerCase().includes('kopi'))) unlocked.add('uni-1');
  if (kantongList.length >= 6) unlocked.add('uni-2');
  if (uniqueDays.size >= 7) unlocked.add('uni-3');
  if (
    transactions.some((t) => {
      const hr = new Date(t.date).getHours();
      return hr >= 4 && hr < 8;
    })
  ) {
    unlocked.add('uni-4');
  }
  if (savingsGoals.length >= 3) unlocked.add('uni-5');
  if (kantongList.length >= 5) unlocked.add('uni-6');
  if (transactions.some((t) => t.note.trim().length >= 15)) unlocked.add('uni-7');
  if (userProfile.name && userProfile.name.toUpperCase() !== 'REX' && userProfile.name !== 'Rex User') {
    unlocked.add('uni-8');
  }
  if (Boolean(userProfile.avatarUri)) unlocked.add('uni-9');
  if (transactions.some((t) => t.amount >= 100_000 && t.amount % 100_000 === 0)) {
    unlocked.add('uni-10');
  }
  if (
    transactions.some((t) => {
      const n = t.note.toLowerCase();
      return n.includes('bakso') || n.includes('mie');
    })
  ) {
    unlocked.add('uni-11');
  }
  if (settings.pinLockEnabled) unlocked.add('uni-12');
  if (settings.smartSplitEnabled) unlocked.add('uni-13');
  if (unlocked.size >= 10) unlocked.add('uni-14');
  if (unlocked.size >= 25) unlocked.add('uni-15');
  if (userProfile.paydayDate !== 25) unlocked.add('uni-16');
  if (incomes.length >= 1 && expenses.length >= 1) unlocked.add('uni-17');

  // Check uni-18 based on XP
  const rankAfter = calculateRankInfo(Array.from(unlocked));
  if (rankAfter.totalXp >= 5000) unlocked.add('uni-18');

  return Array.from(unlocked);
}
