import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { getDatabase } from '~utils/database/database';
import { coverColumnWidth, coverRowHeight, embedCoverImages, headerRowHeight, type SheetCover } from '~utils/excelCoverImages';
import { mapWithLimit, thumbnailJpeg } from '~utils/excelCoverThumb';
import { loadPaceMap } from '~utils/readingPace';

// Browser build: the package entry pulls in Node `fs`, which Metro cannot bundle.
const XLSX = require('xlsx/dist/xlsx.mini.min') as {
  utils: {
    book_new: () => unknown;
    aoa_to_sheet: (rows: unknown[][]) => unknown;
    book_append_sheet: (book: unknown, sheet: unknown, name: string) => void;
  };
  write: (book: unknown, options: { type: 'array'; bookType: 'xlsx' }) => Uint8Array | number[];
};

const SKIP_TABLES = new Set(['board_data', 'categories', 'sqlite_sequence']);

const SHEET_ORDER = [
  'books',
  'book_notes',
  'book_ratings',
  'book_dates',
  'goal_items',
  'user_goal',
  'custom_categories',
  'user_votes',
  'book_votes',
  'user_profile',
];

const SHEET_TITLE: Record<string, [string, string]> = {
  books: ['Books', 'Книги'],
  book_notes: ['Notes', 'Заметки'],
  book_ratings: ['Ratings', 'Оценки'],
  book_dates: ['Dates', 'Даты'],
  goal_items: ['Page log', 'Журнал страниц'],
  user_goal: ['Goal', 'Цель'],
  custom_categories: ['My genres', 'Мои жанры'],
  user_votes: ['My votes', 'Мои голоса'],
  book_votes: ['Vote counts', 'Голоса'],
  user_profile: ['Profile', 'Профиль'],
  reading_pace: ['Finish pace', 'Темп чтения'],
};

const COLUMN_TITLE: Record<string, [string, string]> = {
  book_id: ['Book id', 'ID книги'],
  title: ['Title', 'Название'],
  authors: ['Authors', 'Авторы'],
  pages: ['Pages', 'Страницы'],
  category_value: ['Genre', 'Жанр'],
  category_path: ['Genre path', 'Путь жанра'],
  book_status: ['Status', 'Статус'],
  added: ['Added', 'Добавлено'],
  rating: ['Rating', 'Оценка'],
  votes_count: ['Votes', 'Голоса'],
  comment: ['Note', 'Заметка'],
  comment_added: ['Note date', 'Дата заметки'],
  annotation: ['Annotation', 'Аннотация'],
  cover_path: ['Cover', 'Обложка'],
  item_id: ['Entry id', 'ID записи'],
  added_at: ['Logged at', 'Записано'],
  number_of_pages: ['Page goal', 'Цель по страницам'],
  goal_type: ['Goal type', 'Тип цели'],
  current_page: ['Current page', 'Текущая страница'],
  pages_per_day: ['Pages a day', 'Страниц в день'],
  email: ['Email', 'Почта'],
  user_id: ['User id', 'ID пользователя'],
};

const STATUS_LABEL: Record<string, [string, string]> = {
  inProgress: ['Reading', 'Читаю'],
  planned: ['Planned', 'В планах'],
  completed: ['Finished', 'Прочитано'],
  all: ['All', 'Все'],
};

const pick = (pair: [string, string] | undefined, isRu: boolean, fallback: string) => (pair ? pair[isRu ? 1 : 0] : fallback);

const sheetName = (table: string, isRu: boolean) => {
  const raw = pick(SHEET_TITLE[table], isRu, table).replace(/[\\/?*[\]:]/g, ' ');
  return raw.slice(0, 31);
};

const formatTime = (value: number, language: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(language);
};

const cellValue = (column: string, value: unknown, language: string): string | number => {
  if (value === null || value === undefined) return '';
  if (column === 'authors' && typeof value === 'string') {
    try {
      const parsed = JSON.parse(value) as unknown;
      if (Array.isArray(parsed)) return parsed.map(String).join(', ');
    } catch {
      return value;
    }
  }
  if (column === 'book_status' && typeof value === 'string' && STATUS_LABEL[value]) {
    return pick(STATUS_LABEL[value], language.toLowerCase().startsWith('ru'), value);
  }
  if (typeof value === 'number' && value > 1_000_000_000_000) return formatTime(value, language);
  if (typeof value === 'string' && value.length > 4000) return `${value.slice(0, 4000)}…`;
  if (typeof value === 'object') return JSON.stringify(value);
  return value as string | number;
};

type Row = Record<string, unknown>;

type SheetLayout = {
  '!cols'?: { wpx: number }[];
  '!rows'?: { hpt: number }[];
};

const appendTable = (book: unknown, table: string, columns: string[], rows: Row[], language: string) => {
  const isRu = language.toLowerCase().startsWith('ru');
  const headers = columns.map((column) => pick(COLUMN_TITLE[column], isRu, column));
  const body = rows.map((row) => columns.map((column) => cellValue(column, row[column], language)));
  const sheet = XLSX.utils.aoa_to_sheet([headers, ...body]);
  XLSX.utils.book_append_sheet(book, sheet, sheetName(table, isRu));
};

const appendBooks = (book: unknown, columns: string[], rows: Row[], language: string, thumbs: (Uint8Array | null)[]) => {
  const isRu = language.toLowerCase().startsWith('ru');
  const headers = [pick(COLUMN_TITLE.cover_path, isRu, 'Cover'), ...columns.map((column) => pick(COLUMN_TITLE[column], isRu, column))];
  const body = rows.map((row) => ['', ...columns.map((column) => cellValue(column, row[column], language))]);
  const sheet = XLSX.utils.aoa_to_sheet([headers, ...body]) as SheetLayout;
  sheet['!cols'] = [coverColumnWidth];
  sheet['!rows'] = [headerRowHeight, ...thumbs.map((thumb) => (thumb ? coverRowHeight : headerRowHeight))];
  XLSX.utils.book_append_sheet(book, sheet, sheetName('books', isRu));
  return thumbs.flatMap((bytes, index) => (bytes ? [{ row: index + 1, bytes }] : []));
};

export const shareDatabaseExcel = async (language: string): Promise<void> => {
  const database = await getDatabase();
  const found = await database.getAllAsync<{ name: string }>(
    `SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name`,
  );
  const names = found.map((item) => item.name).filter((name) => !SKIP_TABLES.has(name));
  names.sort((left, right) => {
    const leftIndex = SHEET_ORDER.indexOf(left);
    const rightIndex = SHEET_ORDER.indexOf(right);
    return (leftIndex === -1 ? 99 : leftIndex) - (rightIndex === -1 ? 99 : rightIndex);
  });

  const workbook = XLSX.utils.book_new();
  let covers: SheetCover[] = [];
  for (const name of names) {
    const safeName = `"${name.replace(/"/g, '""')}"`;
    const info = await database.getAllAsync<{ name: string }>(`PRAGMA table_info(${safeName})`);
    const columns = info.map((column) => column.name).filter((column) => column !== 'id');
    const rows = await database.getAllAsync<Row>(`SELECT * FROM ${safeName}`);
    if (name === 'books') {
      const textColumns = columns.filter((column) => column !== 'cover_path');
      const thumbs = await mapWithLimit(rows, 3, (row) => thumbnailJpeg(typeof row.cover_path === 'string' ? row.cover_path : ''));
      covers = appendBooks(workbook, textColumns, rows, language, thumbs);
      continue;
    }
    appendTable(workbook, name, columns, rows, language);
  }

  const pace = await loadPaceMap();
  const paceRows = Object.entries(pace).map(([bookId, entry]) => ({
    book_id: bookId,
    current_page: entry.currentPage,
    pages_per_day: entry.perDay,
  }));
  appendTable(workbook, 'reading_pace', ['book_id', 'current_page', 'pages_per_day'], paceRows, language);

  const written = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
  const xlsx = embedCoverImages(written instanceof Uint8Array ? written : new Uint8Array(written), covers);
  const stamp = new Date().toISOString().slice(0, 10);
  const file = new File(Paths.cache, `bookdesk-${stamp}.xlsx`);
  if (file.exists) file.delete();
  file.create();
  file.write(xlsx);

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) throw new Error('sharing-unavailable');
  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    UTI: 'org.openxmlformats.spreadsheetml.sheet',
    dialogTitle: language.toLowerCase().startsWith('ru') ? 'Выгрузка BookDesk' : 'BookDesk export',
  });
};
