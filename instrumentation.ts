const EVERY_MS = 10 * 60 * 1000;

/**
 * Runs the abandoned-checkout sweep inside the server process, so alerts don't depend on a
 * crontab entry. Production only, so a dev server never emails about real leads.
 */
export function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "production") return;

  const run = async () => {
    try {
      const { sweepAbandoned } = await import("@/app/lib/abandonedSweep");
      await sweepAbandoned();
    } catch (err) {
      console.error("Abandoned sweep failed", err);
    }
  };
  setTimeout(run, 60 * 1000).unref();
  setInterval(run, EVERY_MS).unref();
}
