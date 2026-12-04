import { File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/** Narrow JPEG so a shelf of covers stays a small spreadsheet. */
const THUMB_WIDTH = 110;
const JPEG_QUALITY = 0.55;

const base64ToBytes = (base64: string) => {
  const binary = globalThis.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
};

const downloadToCache = async (url: string): Promise<string | null> => {
  const response = await globalThis.fetch(url);
  if (!response.ok) return null;
  const file = new File(Paths.cache, `bookdesk-cover-${Date.now()}-${Math.random().toString(16).slice(2)}.img`);
  file.create();
  file.write(new Uint8Array(await response.arrayBuffer()));
  return file.uri;
};

const removeQuietly = (uri: string | null) => {
  if (!uri) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // Cache cleanup is optional.
  }
};

/** Returns a small JPEG, or null when this cover cannot be read. */
export const thumbnailJpeg = async (coverPath: string): Promise<Uint8Array | null> => {
  const source = coverPath.trim();
  if (!source) return null;
  let downloaded: string | null = null;
  let rendered: string | null = null;
  try {
    let uri = source;
    if (/^https?:\/\//i.test(source)) {
      downloaded = await downloadToCache(source);
      if (!downloaded) return null;
      uri = downloaded;
    } else if (!source.startsWith('data:') && !source.startsWith('file:') && !source.startsWith('content:')) {
      return null;
    }
    const context = ImageManipulator.manipulate(uri);
    context.resize({ width: THUMB_WIDTH });
    const renderedImage = await context.renderAsync();
    const image = await renderedImage.saveAsync({
      compress: JPEG_QUALITY,
      format: SaveFormat.JPEG,
      base64: true,
    });
    rendered = image.uri;
    if (!image.base64) return null;
    return base64ToBytes(image.base64);
  } catch {
    return null;
  } finally {
    removeQuietly(downloaded);
    removeQuietly(rendered);
  }
};

export const mapWithLimit = async <T, R>(items: T[], limit: number, worker: (item: T, index: number) => Promise<R>): Promise<R[]> => {
  const results = new Array<R>(items.length);
  let cursor = 0;
  const run = async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index], index);
    }
  };
  const workers = Math.max(1, Math.min(limit, items.length));
  await Promise.all(Array.from({ length: workers }, () => run()));
  return results;
};
