import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

const logEvent = vi.fn();
const initializeAnalytics = vi.fn(() => "analytics");
const isSupported = vi.fn(async () => true);

vi.mock("./firebase.js", () => ({ app: "app" }));
vi.mock("firebase/analytics", () => ({ logEvent, initializeAnalytics, isSupported }));

const flush = () => new Promise((resolve) => setTimeout(resolve, 20));

describe("analytics", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    isSupported.mockResolvedValue(true);
    vi.stubEnv("PROD", true);
    vi.stubEnv("VITE_FIREBASE_API_KEY", "key");
    vi.stubEnv("VITE_FIREBASE_MEASUREMENT_ID", "G-TEST");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  async function initAndTrack() {
    const { initAnalytics, trackEvent } = await import("./analytics.js");
    initAnalytics();
    trackEvent("login", { method: "Google" });
    await flush();
  }

  it("delivers events tracked while analytics is still loading", async () => {
    await initAndTrack();
    expect(logEvent).toHaveBeenCalledWith("analytics", "login", { method: "Google" });
  });

  it.each(["PROD", "VITE_FIREBASE_API_KEY", "VITE_FIREBASE_MEASUREMENT_ID"])(
    "stays off without %s",
    async (name) => {
      vi.stubEnv(name, "");
      await initAndTrack();
      expect(initializeAnalytics).not.toHaveBeenCalled();
      expect(logEvent).not.toHaveBeenCalled();
    }
  );

  it("drops events when the browser does not support analytics", async () => {
    isSupported.mockResolvedValue(false);
    await initAndTrack();
    expect(logEvent).not.toHaveBeenCalled();
  });
});
