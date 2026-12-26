import { useEffect, useState } from "react";

const RETRY_KEY = "app-error-last-retry";
const RETRY_DELAY_MS = 3_000;
const RETRY_COOLDOWN_MS = 60_000;
const SUPPORT_EMAIL = ""; // add your support email to show the contact link

/** Time of the last automatic retry, or null if storage is blocked. */
const readLastRetry = (): number | null => {
  try {
    return Number(sessionStorage.getItem(RETRY_KEY));
  } catch {
    return null;
  }
};

const styles = `
  .ef-page { min-height: 100vh; box-sizing: border-box; display: flex;
    align-items: flex-start; justify-content: center; padding: 64px 16px;
    background: #f1f1f1; color: #303030;
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
  .ef-card { width: 100%; max-width: 440px; box-sizing: border-box; overflow: hidden;
    position: relative; padding: 32px 24px 24px; text-align: center;
    background: #fff; border-radius: 12px;
    box-shadow: 0 1px 2px rgba(0,0,0,.08), 0 0 0 1px rgba(0,0,0,.06); }
  .ef-icon { width: 48px; height: 48px; margin: 0 auto 16px; border-radius: 50%;
    display: grid; place-items: center; background: #fff1e3; color: #8a5200; }
  .ef-title { margin: 0 0 8px; font-size: 18px; line-height: 24px; font-weight: 650; }
  .ef-text { margin: 0 0 24px; font-size: 14px; line-height: 20px; color: #616161; }
  .ef-button { display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    min-width: 140px; min-height: 36px; padding: 8px 16px; border: 0; border-radius: 8px;
    background: #303030; color: #fff; font: inherit; font-size: 13px; font-weight: 600;
    cursor: pointer; }
  .ef-button:hover { background: #1a1a1a; }
  .ef-button:focus-visible { outline: 2px solid #005bd3; outline-offset: 2px; }
  .ef-button:disabled { opacity: .7; cursor: wait; }
  .ef-spinner { width: 14px; height: 14px; border-radius: 50%;
    border: 2px solid rgba(255,255,255,.35); border-top-color: #fff;
    animation: ef-spin .7s linear infinite; }
  .ef-help { margin: 16px 0 0; font-size: 12px; color: #616161; }
  .ef-help a { color: #005bd3; }
  .ef-progress { position: absolute; left: 0; bottom: 0; width: 100%; height: 3px;
    background: #303030; transform-origin: left;
    animation: ef-fill ${RETRY_DELAY_MS}ms linear forwards; }
  @keyframes ef-spin { to { transform: rotate(360deg); } }
  @keyframes ef-fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  @media (prefers-reduced-motion: reduce) {
    .ef-spinner, .ef-progress { animation: none; }
    .ef-progress { display: none; }
  }
`;

/**
 * Shown when the app fails to load, e.g. the database can't be reached.
 * Plain HTML, because Polaris and App Bridge aren't loaded at this point.
 */
export default function ErrorFallback() {
  const [status, setStatus] = useState<"idle" | "auto" | "manual">("idle");
  const [hasRetried, setHasRetried] = useState(false);

  useEffect(() => {
    const lastRetry = readLastRetry();
    // Storage can be blocked inside the admin iframe: leave it to the button
    if (lastRetry === null) return;

    // One automatic retry a minute, so a lasting error can't loop
    if (Date.now() - lastRetry <= RETRY_COOLDOWN_MS) {
      setHasRetried(true);
      return;
    }

    setStatus("auto");
    const timer = setTimeout(() => {
      try {
        sessionStorage.setItem(RETRY_KEY, String(Date.now()));
      } catch {
        setStatus("idle"); // can't record the retry, so don't risk a loop
        return;
      }
      window.location.reload();
    }, RETRY_DELAY_MS);

    return () => clearTimeout(timer);
  }, []);

  const handleRetry = () => {
    setStatus("manual");
    window.location.reload();
  };

  const title = hasRetried ? "Still unable to load the app" : "We're having trouble loading the app";

  const message =
    status === "auto"
      ? "This is usually temporary. Retrying automatically…"
      : hasRetried
        ? "The problem hasn’t cleared yet. Wait a minute, then try again."
        : "Something went wrong while connecting to Tarchon. Your configuration is safe. Please try again in a moment.Try again";

  return (
    <main className="ef-page">
      <style>{styles}</style>
      <div className="ef-card" role="alert">
        <div className="ef-icon" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
            <path d="M12 9v4M12 17h.01" />
          </svg>
        </div>

        <h1 className="ef-title">{title}</h1>
        <p className="ef-text">{message}</p>

        <button type="button" className="ef-button" onClick={handleRetry}
          disabled={status === "manual"}>
          {status === "manual" && <span className="ef-spinner" aria-hidden="true" />}
          {status === "manual" ? "Reloading…" : status === "auto" ? "Retry now" : "Try again"}
        </button>

        {hasRetried && SUPPORT_EMAIL && (
          <p className="ef-help">
            Need help?{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`} target="_blank" rel="noreferrer">
              Contact support
            </a>
          </p>
        )}

        {status === "auto" && <div className="ef-progress" aria-hidden="true" />}
      </div>
    </main>
  );
}