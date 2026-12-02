// ============================================================
// RexCash — Report Exporter (CSV & PDF)
// ============================================================
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import type { AppState } from '../types';
import { formatIDR } from './finance';

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeHtml(value: string | number): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDateReadable(iso: string): string {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

function getFileDateStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

/**
 * Exports user profile summary, pockets, and transactions to a CSV file
 * and opens the native share sheet.
 */
export async function exportReportAsCsv(state: AppState): Promise<void> {
  const { userProfile, kantongList, transactions } = state;

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const lines: string[] = [];

  // Section 1: Summary
  lines.push('RINGKASAN AKUN REXCASH');
  lines.push(['Nama', 'Tanggal Gajian', 'Saldo Utama', 'Total Pemasukan', 'Total Pengeluaran'].join(','));
  lines.push(
    [
      escapeCsvCell(userProfile.name),
      escapeCsvCell(`Tanggal ${userProfile.paydayDate}`),
      escapeCsvCell(userProfile.totalBalance),
      escapeCsvCell(totalIncome),
      escapeCsvCell(totalExpense),
    ].join(','),
  );
  lines.push('');

  // Section 2: Pockets
  lines.push('DAFTAR KANTONG BUDGET');
  lines.push(['Nama Kantong', 'Anggaran (Rp)', 'Terpakai (Rp)', 'Sisa (Rp)'].join(','));
  for (const k of kantongList) {
    lines.push(
      [
        escapeCsvCell(k.name),
        escapeCsvCell(k.budget),
        escapeCsvCell(k.spent),
        escapeCsvCell(k.budget - k.spent),
      ].join(','),
    );
  }
  lines.push('');

  // Section 3: Transactions
  lines.push('RIWAYAT TRANSAKSI');
  lines.push(['Tanggal', 'Tipe', 'Kategori', 'Nominal (Rp)', 'Catatan'].join(','));
  for (const tx of transactions) {
    lines.push(
      [
        escapeCsvCell(formatDateReadable(tx.date)),
        escapeCsvCell(tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran'),
        escapeCsvCell(tx.categoryName),
        escapeCsvCell(tx.amount),
        escapeCsvCell(tx.note),
      ].join(','),
    );
  }

  // Add UTF-8 BOM for proper Excel/Sheets compatibility
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const filename = `RexCash_Laporan_${getFileDateStamp()}.csv`;
  const file = new File(Paths.cache, filename);
  file.write(csvContent);

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    throw new Error('Fitur berbagi file tidak tersedia di perangkat ini.');
  }

  await Sharing.shareAsync(file.uri, {
    mimeType: 'text/csv',
    dialogTitle: 'Bagikan Laporan CSV RexCash',
    UTI: 'public.comma-separated-values-text',
  });
}

/**
 * Exports a Neo-Brutalist styled PDF report containing summary, pockets, and transactions,
 * then opens the native share sheet.
 */
export async function exportReportAsPdf(state: AppState): Promise<void> {
  const { userProfile, kantongList, transactions } = state;

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const pocketsRows =
    kantongList.length > 0
      ? kantongList
          .map(
            (k) => `
        <tr>
          <td><strong>${escapeHtml(k.name)}</strong></td>
          <td class="num">${escapeHtml(formatIDR(k.budget))}</td>
          <td class="num">${escapeHtml(formatIDR(k.spent))}</td>
          <td class="num ${k.budget - k.spent < 0 ? 'neg' : 'pos'}">${escapeHtml(formatIDR(k.budget - k.spent))}</td>
        </tr>`,
          )
          .join('')
      : `<tr><td colspan="4" class="empty">Belum ada data kantong.</td></tr>`;

  const txRows =
    transactions.length > 0
      ? transactions
          .map(
            (tx) => `
        <tr>
          <td>${escapeHtml(formatDateReadable(tx.date))}</td>
          <td><span class="badge ${tx.type === 'income' ? 'badge-in' : 'badge-out'}">${tx.type === 'income' ? 'MASUK' : 'KELUAR'}</span></td>
          <td>${escapeHtml(tx.categoryName)}</td>
          <td>${escapeHtml(tx.note)}</td>
          <td class="num ${tx.type === 'income' ? 'pos' : 'neg'}">${tx.type === 'income' ? '+' : '-'}${escapeHtml(formatIDR(tx.amount))}</td>
        </tr>`,
          )
          .join('')
      : `<tr><td colspan="5" class="empty">Belum ada riwayat transaksi.</td></tr>`;

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #FCF9EF;
      color: #111111;
      padding: 24px;
      margin: 0;
    }
    .header {
      background: #111111;
      color: #FCF9EF;
      padding: 18px 20px;
      border: 3px solid #111111;
      border-radius: 10px;
      margin-bottom: 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .brand {
      font-size: 22px;
      font-weight: 900;
      letter-spacing: 1px;
    }
    .brand span { color: #E63946; }
    .meta {
      font-size: 11px;
      text-align: right;
      opacity: 0.9;
    }
    .summary-grid {
      display: flex;
      gap: 12px;
      margin-bottom: 20px;
    }
    .card {
      flex: 1;
      background: #FFFFFF;
      border: 2.5px solid #111111;
      border-radius: 8px;
      padding: 12px 14px;
      box-shadow: 3px 3px 0 #111111;
    }
    .card-label {
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      color: #5B403F;
      margin-bottom: 4px;
    }
    .card-value {
      font-size: 16px;
      font-weight: 900;
    }
    h2 {
      font-size: 14px;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      background: #E63946;
      color: #FFFFFF;
      display: inline-block;
      padding: 5px 12px;
      border: 2px solid #111111;
      border-radius: 6px;
      margin: 16px 0 10px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      background: #FFFFFF;
      border: 2.5px solid #111111;
      margin-bottom: 18px;
    }
    th {
      background: #F1EEE4;
      font-size: 11px;
      font-weight: 900;
      text-transform: uppercase;
      text-align: left;
      padding: 9px 10px;
      border-bottom: 2.5px solid #111111;
    }
    td {
      font-size: 12px;
      padding: 8px 10px;
      border-bottom: 1px solid #DDDAD0;
    }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .pos { color: #15803D; font-weight: 800; }
    .neg { color: #B7102A; font-weight: 800; }
    .empty { text-align: center; color: #5F5E5E; padding: 16px; }
    .badge {
      display: inline-block;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 9px;
      font-weight: 900;
      border: 1.5px solid #111111;
    }
    .badge-in { background: #DCFCE7; color: #15803D; }
    .badge-out { background: #FFDAD8; color: #B7102A; }
    .footer {
      margin-top: 20px;
      font-size: 10px;
      text-align: center;
      color: #5B403F;
      font-weight: 700;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">REX<span>CASH</span> LAPORAN KEUANGAN</div>
    <div class="meta">
      <div><strong>${escapeHtml(userProfile.name)}</strong> • Gajian Tgl ${escapeHtml(userProfile.paydayDate)}</div>
      <div>Dicetak: ${escapeHtml(formatDateReadable(new Date().toISOString()))}</div>
    </div>
  </div>

  <div class="summary-grid">
    <div class="card">
      <div class="card-label">Saldo Utama</div>
      <div class="card-value">${escapeHtml(formatIDR(userProfile.totalBalance))}</div>
    </div>
    <div class="card">
      <div class="card-label">Total Pemasukan</div>
      <div class="card-value pos">${escapeHtml(formatIDR(totalIncome))}</div>
    </div>
    <div class="card">
      <div class="card-label">Total Pengeluaran</div>
      <div class="card-value neg">${escapeHtml(formatIDR(totalExpense))}</div>
    </div>
  </div>

  <h2>Daftar Kantong (${kantongList.length})</h2>
  <table>
    <thead>
      <tr>
        <th>Kantong</th>
        <th class="num">Anggaran</th>
        <th class="num">Terpakai</th>
        <th class="num">Sisa</th>
      </tr>
    </thead>
    <tbody>
      ${pocketsRows}
    </tbody>
  </table>

  <h2>Riwayat Transaksi (${transactions.length})</h2>
  <table>
    <thead>
      <tr>
        <th>Tanggal</th>
        <th>Tipe</th>
        <th>Kategori</th>
        <th>Catatan</th>
        <th class="num">Nominal</th>
      </tr>
    </thead>
    <tbody>
      ${txRows}
    </tbody>
  </table>

  <div class="footer">REXCASH NEO-MANGA EXPENSE TRACKER • LAPORAN RESMI PENGGUNA</div>
</body>
</html>`;

  const { uri } = await Print.printToFileAsync({ html });
  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    throw new Error('Fitur berbagi file tidak tersedia di perangkat ini.');
  }

  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    dialogTitle: 'Bagikan Laporan PDF RexCash',
    UTI: 'com.adobe.pdf',
  });
}
