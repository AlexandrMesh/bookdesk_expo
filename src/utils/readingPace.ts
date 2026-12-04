import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'bookdesk.readingPace.v1';

export type PaceEntry = {
  currentPage: string;
  perDay: string;
};

export type PaceMap = Record<string, PaceEntry>;

export async function loadPaceMap(): Promise<PaceMap> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as PaceMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export async function savePaceEntry(bookId: string, entry: PaceEntry): Promise<void> {
  const map = await loadPaceMap();
  map[bookId] = entry;
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}

export function daysUntilFinish(totalPages: number, currentPage: number, pagesPerDay: number): number | null {
  if (!Number.isFinite(totalPages) || totalPages <= 0) return null;
  if (!Number.isFinite(pagesPerDay) || pagesPerDay <= 0) return null;
  if (!Number.isFinite(currentPage) || currentPage < 0) return null;
  const left = totalPages - currentPage;
  if (left <= 0) return 0;
  return Math.ceil(left / pagesPerDay);
}

export function finishDateFromDays(days: number, now = new Date()): Date {
  const date = new Date(now);
  date.setDate(date.getDate() + days);
  return date;
}
