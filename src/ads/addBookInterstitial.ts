import { preloadInterstitial, showInterstitialAwaitingDismiss } from '~ads/yandexInterstitial';

/** First completed add may show; then at most once per 120s. */
const MIN_MS_BETWEEN_SHOWS = 120_000;

let lastShownAt = 0;

export function scheduleInterstitialPreload(delayMs = 2500): () => void {
  const timer = setTimeout(() => {
    void preloadInterstitial();
  }, delayMs);
  return () => clearTimeout(timer);
}

/** Call after a book was saved — not on failure, not on cold start. */
export async function maybeInterstitialAfterAddBook(): Promise<void> {
  if (lastShownAt > 0 && Date.now() - lastShownAt < MIN_MS_BETWEEN_SHOWS) return;
  lastShownAt = Date.now();
  await showInterstitialAwaitingDismiss();
}
