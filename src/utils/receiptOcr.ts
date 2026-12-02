// ============================================================
// RexCash — Receipt OCR & Amount Extraction Helper
// ============================================================
import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';

export interface ReceiptOcrResult {
  amount: number | null;
  merchantNote: string | null;
  isNativeUnavailable?: boolean;
}

/**
 * Checks whether we are running inside Expo Go (StoreClient) or Web where
 * custom native modules like ExpoTextRecognition are unavailable.
 */
function isNativeOcrUnsupportedRuntime(): boolean {
  if (Platform.OS === 'web') return true;
  return (
    Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
    Constants.appOwnership === 'expo'
  );
}

/**
 * Extracts both the total amount and likely store/merchant name from a receipt image.
 * Safely checks runtime & optional native module availability before
 * dynamically requiring expo-text-recognition so Expo Go / Web never crash.
 */
export async function extractReceiptData(imageUri: string): Promise<ReceiptOcrResult> {
  try {
    if (isNativeOcrUnsupportedRuntime()) {
      return { amount: null, merchantNote: null, isNativeUnavailable: true };
    }

    // Verify native module is registered before requiring the JS wrapper
    try {
      const { requireOptionalNativeModule } = require('expo-modules-core');
      if (typeof requireOptionalNativeModule === 'function') {
        const nativeMod = requireOptionalNativeModule('ExpoTextRecognition');
        if (!nativeMod) {
          return { amount: null, merchantNote: null, isNativeUnavailable: true };
        }
      }
    } catch (_) {
      // Ignore if expo-modules-core check is unavailable and fall through to try-catch
    }

    let textRecognitionModule: any = null;
    try {
      textRecognitionModule = require('expo-text-recognition');
    } catch (_) {
      return { amount: null, merchantNote: null, isNativeUnavailable: true };
    }

    const getTextFromFrame =
      textRecognitionModule?.getTextFromFrame ||
      textRecognitionModule?.default?.getTextFromFrame;

    if (typeof getTextFromFrame !== 'function') {
      return { amount: null, merchantNote: null, isNativeUnavailable: true };
    }

    const lines: string[] = await getTextFromFrame(imageUri);
    if (!lines || !Array.isArray(lines) || lines.length === 0) {
      return { amount: null, merchantNote: null };
    }

    return {
      amount: parseReceiptTotal(lines),
      merchantNote: parseReceiptMerchant(lines),
    };
  } catch (_) {
    // Graceful fallback for missing native modules or scan issues
    return { amount: null, merchantNote: null };
  }
}

/**
 * Backward-compatible helper that returns only the extracted total amount.
 */
export async function extractReceiptAmount(imageUri: string): Promise<number | null> {
  const res = await extractReceiptData(imageUri);
  return res.amount;
}

/**
 * Extracts a clean store/merchant name from the top lines of a scanned receipt.
 */
export function parseReceiptMerchant(lines: string[]): string | null {
  const skipPatterns = [
    /^struk/i,
    /^nota/i,
    /^receipt/i,
    /^invoice/i,
    /^npwp/i,
    /^telp/i,
    /^hp\b/i,
    /^jl\./i,
    /^jalan\b/i,
    /^kasir/i,
    /^tanggal/i,
    /^tgl\b/i,
    /^no\./i,
    /^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}/,
    /^rp\.?\s*\d/i,
  ];

  for (let i = 0; i < Math.min(lines.length, 5); i++) {
    const raw = lines[i].trim().replace(/\s+/g, ' ');
    if (raw.length < 3 || raw.length > 50) continue;
    // Must contain at least 2 letters and not be mostly digits
    const letterCount = (raw.match(/[a-zA-Z]/g) || []).length;
    if (letterCount < 2) continue;
    if (skipPatterns.some((re) => re.test(raw))) continue;

    return raw.slice(0, 40);
  }

  return null;
}

/**
 * Parses lines of text from an Indonesian receipt/invoice
 * to locate the Grand Total or largest realistic transaction amount.
 */
export function parseReceiptTotal(lines: string[]): number | null {
  const totalKeywords = [
    'grand total',
    'total bayar',
    'total akhir',
    'total tagihan',
    'total belanja',
    'total',
    'subtotal',
    'jumlah',
    'bayar',
    'tunai',
    'cash',
    'debit',
  ];

  // Candidates found near total keywords
  const keywordCandidates: number[] = [];
  // All valid numeric amounts found in receipt
  const allAmounts: number[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase().trim();

    // Check if line contains a total keyword
    const hasKeyword = totalKeywords.some((kw) => line.includes(kw));

    // Extract numbers from this line
    const extractedThisLine = extractAmountsFromText(lines[i]);

    if (hasKeyword) {
      if (extractedThisLine.length > 0) {
        keywordCandidates.push(...extractedThisLine);
      } else if (i + 1 < lines.length) {
        // Check next line in case amount is on the adjacent line
        const nextLineAmounts = extractAmountsFromText(lines[i + 1]);
        if (nextLineAmounts.length > 0) {
          keywordCandidates.push(...nextLineAmounts);
        }
      }
    }

    allAmounts.push(...extractedThisLine);
  }

  // 1. If keyword candidates exist, take the highest candidate
  if (keywordCandidates.length > 0) {
    const validKeywordAmounts = keywordCandidates.filter((n) => n >= 500 && n <= 100_000_000);
    if (validKeywordAmounts.length > 0) {
      return Math.max(...validKeywordAmounts);
    }
  }

  // 2. Otherwise fall back to the highest reasonable amount found on receipt
  const filtered = allAmounts.filter(
    (n) => n >= 1_000 && n <= 50_000_000 && !isLikelyYearOrDate(n),
  );

  if (filtered.length > 0) {
    return Math.max(...filtered);
  }

  return null;
}

/**
 * Extracts possible numeric amounts from a string line.
 * Handles Indonesian formats like "Rp 45.000", "45.000,00", "150,000", "75000".
 */
function extractAmountsFromText(text: string): number[] {
  const results: number[] = [];

  // Match currency expressions like "Rp. 45.000", "Rp45,000", "45.000"
  // Remove currency prefix and clean characters
  const clean = text.replace(/rp\.?/gi, ' ').trim();

  // Regex to match numbers with dots or commas as thousand/decimal separators
  const pattern = /(?:\b|\s)(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{2})?|\d{4,9})(?:\b|\s)/g;
  let match;

  while ((match = pattern.exec(clean)) !== null) {
    const rawNumStr = match[1];
    const parsed = parseIndonesianNumber(rawNumStr);
    if (parsed && !isNaN(parsed) && parsed > 0) {
      results.push(parsed);
    }
  }

  return results;
}

/**
 * Parses Indonesian number strings like "45.000" or "45.000,00" or "45000"
 */
function parseIndonesianNumber(str: string): number | null {
  let s = str.trim();

  // If ends with ,00 or .00 (cents), strip them
  s = s.replace(/[,.]00$/, '');

  // If contains dots as thousand separators (e.g. 50.000)
  if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    return parseInt(s.replace(/\./g, ''), 10);
  }

  // If contains commas as thousand separators (e.g. 50,000)
  if (/^\d{1,3}(,\d{3})+$/.test(s)) {
    return parseInt(s.replace(/,/g, ''), 10);
  }

  // Plain integers
  if (/^\d+$/.test(s)) {
    return parseInt(s, 10);
  }

  return null;
}

function isLikelyYearOrDate(n: number): boolean {
  // Ignore 4-digit years like 2024, 2025, 2026, 2027
  return n >= 2020 && n <= 2035;
}
