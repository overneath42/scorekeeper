import type { Analytics } from "firebase/analytics";

/**
 * Every event the app sends. Params must never include user-entered text
 * (player, game, or template names).
 */
interface AnalyticsEvents {
  game_created: {
    player_count: number;
    has_target_score: boolean;
    is_timed: boolean;
    turn_tracking: boolean;
    from_template: boolean;
  };
  game_completed: {
    reason: "target_reached" | "time_expired" | "manual";
    player_count: number;
  };
  template_saved: { player_count: number };
  login: { method: "Google" };
}

type LogFn = (name: string, params: object) => void;

let logger: Promise<LogFn | null> | null = null;

async function loadLogger(): Promise<LogFn | null> {
  try {
    const [{ app }, { initializeAnalytics, isSupported, logEvent }] = await Promise.all([
      import("./firebase.js"),
      import("firebase/analytics"),
    ]);
    if (!(await isSupported())) return null;

    const analytics: Analytics = initializeAnalytics(app);
    return (name, params) => logEvent(analytics, name, params);
  } catch (error) {
    console.warn("Analytics unavailable:", error);
    return null;
  }
}

/**
 * Starts Google Analytics in configured production builds. Page views are not
 * sent from code: GA4 records the first one on load, and its enhanced
 * measurement records the history changes made by Barba.
 */
export function initAnalytics(): void {
  const { PROD, VITE_FIREBASE_API_KEY, VITE_FIREBASE_MEASUREMENT_ID } = import.meta.env;
  if (logger || !PROD || !VITE_FIREBASE_API_KEY || !VITE_FIREBASE_MEASUREMENT_ID) return;
  logger = loadLogger();
}

/** Safe to call anywhere: does nothing unless `initAnalytics` started analytics. */
export function trackEvent<K extends keyof AnalyticsEvents>(
  name: K,
  params: AnalyticsEvents[K]
): void {
  void logger?.then((log) => log?.(name, params));
}
