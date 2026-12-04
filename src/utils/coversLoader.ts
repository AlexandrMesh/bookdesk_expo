import axios from 'axios';

import { RU } from '~constants/languages';
import i18n from '~translations/i18n';

export interface ICover {
  coverPath: string;
}

const OL_SEARCH = 'https://openlibrary.org/search.json';
const APPLE_SEARCH = 'https://itunes.apple.com/search';
const REQUEST_TIMEOUT = 12000;
const MAX_COVERS = 8;
const MIN_COVER_BYTES = 4000;
const USER_AGENT = 'BookDesk/1.0 (reading diary; cover lookup)';

// Workbooks, summaries and fanfic compilations share the title words but are not the book.
const BAD_TEXT = /summary|workbook|journal|companion|adaptation|study guide|cliffs?notes|sparknotes|саммари|краткое содержание|пересказ|конспект|фанфик/i;

const IGNORABLE_TOKENS = new Set(['a', 'an', 'the', 'и']);

interface ScoredCover {
  coverPath: string;
  score: number;
  index: number;
}

interface OpenLibraryDoc {
  title?: string;
  author_name?: string[];
  cover_i?: number;
  edition_count?: number;
  language?: string[];
}

interface LibraryCandidate {
  title: string;
  coverId: number;
  editionCount: number;
  languages: string[];
  score: number;
}

interface AppleEbook {
  trackName?: string;
  artistName?: string;
  artworkUrl100?: string;
  kind?: string;
}

const normalizeTitle = (value: string): string =>
  value
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[«»„“”"'`]/g, '')
    .replace(/[^0-9a-z\u0400-\u04ff\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const titleTokens = (value: string): string[] => normalizeTitle(value).split(' ').filter(Boolean);

/**
 * 1 means the same title. A leading "the" still passes.
 * Extra words, summaries and workbooks fall below 0.9 and are dropped.
 */
const scoreTitleMatch = (query: string, candidate: string): number => {
  const left = normalizeTitle(query);
  const right = normalizeTitle(candidate);
  if (!left || !right) return 0;
  if (left === right) return 1;
  if (BAD_TEXT.test(candidate)) return 0;

  const queryTokens = titleTokens(query);
  const candidateTokens = titleTokens(candidate);
  if (!queryTokens.length || !candidateTokens.length) return 0;

  const candidateSet = new Set(candidateTokens);
  const querySet = new Set(queryTokens);
  let hits = 0;
  for (const token of querySet) {
    if (candidateSet.has(token)) hits += 1;
  }
  if (hits < querySet.size) {
    return (hits / querySet.size) * 0.7;
  }

  const extras = candidateTokens.filter((token) => !querySet.has(token) && !IGNORABLE_TOKENS.has(token));
  if (extras.some((token) => BAD_TEXT.test(token))) return 0;
  return Math.max(0, 0.96 - extras.length * 0.18);
};

const isAcceptableMatch = (score: number): boolean => score >= 0.9;

const isRussianLocale = (): boolean => (i18n.language || '').toLowerCase().startsWith(RU);

const upscaleAppleArtwork = (url: string): string => url.replace(/100x100bb/g, '600x600bb');

const artworkIdentity = (url: string): string => url.replace(/\/\d+x\d+bb\.(jpe?g|png|webp)$/i, '');

const rankCovers = (covers: ScoredCover[]): ICover[] => {
  const seen = new Set<string>();
  const ranked = [...covers].sort((left, right) => right.score - left.score || left.index - right.index);
  const unique: ICover[] = [];
  for (const cover of ranked) {
    const key = artworkIdentity(cover.coverPath);
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push({ coverPath: cover.coverPath });
    if (unique.length >= MAX_COVERS) break;
  }
  return unique;
};

const searchAppleCountry = async (title: string, country: string): Promise<ScoredCover[]> => {
  const { data } = await axios.get<{ results?: AppleEbook[] }>(APPLE_SEARCH, {
    params: { term: title, country, entity: 'ebook', limit: 25 },
    timeout: REQUEST_TIMEOUT,
    headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
  });
  const results = Array.isArray(data?.results) ? data.results : [];
  const covers: ScoredCover[] = [];
  results.forEach((item, index) => {
    if (item.kind && item.kind !== 'ebook') return;
    const name = item.trackName || '';
    const score = scoreTitleMatch(title, name);
    if (!isAcceptableMatch(score) || BAD_TEXT.test(item.artistName || '') || !item.artworkUrl100) return;
    covers.push({ coverPath: upscaleAppleArtwork(item.artworkUrl100), score, index });
  });
  return covers;
};

const searchAppleBooks = async (title: string, isRu: boolean): Promise<ICover[]> => {
  const countries = isRu ? ['ru', 'us'] : ['us', 'ru'];
  const settled = await Promise.allSettled(countries.map((country) => searchAppleCountry(title, country)));
  const covers: ScoredCover[] = [];
  settled.forEach((result, countryIndex) => {
    if (result.status !== 'fulfilled') {
      console.warn('Apple Books cover search failed:', countries[countryIndex], result.reason);
      return;
    }
    result.value.forEach((cover) => {
      covers.push({ ...cover, index: countryIndex * 100 + cover.index });
    });
  });
  return rankCovers(covers);
};

const isRealCoverBytes = (bytes: Uint8Array): boolean => {
  if (bytes.length < MIN_COVER_BYTES) return false;
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
  const png = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const webp = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
  const gif = bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46;
  if (gif) return false;
  return jpeg || png || webp;
};

const coverUrlFromId = (coverId: number): string => `https://covers.openlibrary.org/b/id/${coverId}-L.jpg?default=false`;

const isRealRemoteCover = async (url: string): Promise<boolean> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'image/*', 'User-Agent': USER_AGENT },
    });
    if (!response.ok) return false;
    const bytes = new Uint8Array(await response.arrayBuffer());
    return isRealCoverBytes(bytes);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
};

const searchOpenLibraryDocs = async (title: string, language?: string): Promise<OpenLibraryDoc[]> => {
  const { data } = await axios.get<{ docs?: OpenLibraryDoc[] }>(OL_SEARCH, {
    params: {
      title,
      limit: 20,
      fields: 'title,author_name,cover_i,edition_count,language',
      ...(language ? { language } : {}),
    },
    timeout: REQUEST_TIMEOUT,
    headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
  });
  return Array.isArray(data?.docs) ? data.docs : [];
};

const withoutShadowEditions = (items: LibraryCandidate[]): LibraryCandidate[] => {
  const bestCount = new Map<string, number>();
  items.forEach((item) => {
    const key = normalizeTitle(item.title);
    bestCount.set(key, Math.max(bestCount.get(key) || 0, item.editionCount));
  });
  return items.filter((item) => {
    const top = bestCount.get(normalizeTitle(item.title)) || 0;
    return !(top >= 5 && item.editionCount * 4 < top);
  });
};

const searchOpenLibrary = async (title: string, isRu: boolean): Promise<ICover[]> => {
  const queries = isRu ? [searchOpenLibraryDocs(title, 'rus'), searchOpenLibraryDocs(title)] : [searchOpenLibraryDocs(title)];
  const settled = await Promise.allSettled(queries);
  const seenIds = new Set<number>();
  const candidates: LibraryCandidate[] = [];

  settled.forEach((result) => {
    if (result.status !== 'fulfilled') {
      console.warn('Open Library cover search failed:', result.reason);
      return;
    }
    result.value.forEach((doc) => {
      const coverId = Number(doc.cover_i);
      const docTitle = doc.title || '';
      const author = (doc.author_name || []).join(', ');
      const score = scoreTitleMatch(title, docTitle);
      if (!coverId || seenIds.has(coverId) || !isAcceptableMatch(score) || BAD_TEXT.test(author)) return;
      seenIds.add(coverId);
      candidates.push({
        title: docTitle,
        coverId,
        editionCount: Number(doc.edition_count) || 0,
        languages: Array.isArray(doc.language) ? doc.language : [],
        score,
      });
    });
  });

  const preferredLanguage = isRu ? 'rus' : 'eng';
  const ranked = withoutShadowEditions(candidates).sort((left, right) => {
    if (right.score !== left.score) return right.score - left.score;
    const langDelta = Number(right.languages.includes(preferredLanguage)) - Number(left.languages.includes(preferredLanguage));
    if (langDelta !== 0) return langDelta;
    return right.editionCount - left.editionCount;
  });

  const checked = await Promise.all(
    ranked.slice(0, MAX_COVERS).map(async (item, index) => {
      const coverPath = coverUrlFromId(item.coverId);
      const real = await isRealRemoteCover(coverPath);
      return real ? { coverPath, score: item.score, index } : null;
    }),
  );

  return rankCovers(checked.filter((item): item is ScoredCover => item !== null));
};

/**
 * Covers for the add/edit book picker.
 * Apple Books needs no key and returns the store artwork for that title.
 * Open Library is only used when the store has nothing, and only if the image is a real file.
 */
export const loadSuggestedCovers = async (bookName: string): Promise<ICover[]> => {
  const title = bookName.trim();
  if (!title) return [];

  const isRu = isRussianLocale();
  const appleCovers = await searchAppleBooks(title, isRu);
  if (appleCovers.length > 0) return appleCovers;
  return searchOpenLibrary(title, isRu);
};
