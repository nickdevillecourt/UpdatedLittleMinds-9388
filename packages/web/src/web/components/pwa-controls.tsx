/// <reference types="vite-plugin-pwa/client" />
import { useEffect, useRef, useState } from "react";
type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};
export function PwaControls({ parent }: { parent: boolean }) {
  const [online, setOnline] = useState(navigator.onLine);
  const [ready, setReady] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [installed, setInstalled] = useState(
    window.matchMedia("(display-mode: standalone)").matches,
  );
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const [message, setMessage] = useState("");
  const update = useRef<((reload?: boolean) => Promise<void>) | null>(null);
  useEffect(() => {
    let cancelled = false;
    const connection = () => setOnline(navigator.onLine);
    const offer = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallEvent);
    };
    const complete = () => {
      setInstalled(true);
      setInstall(null);
    };
    window.addEventListener("online", connection);
    window.addEventListener("offline", connection);
    window.addEventListener("beforeinstallprompt", offer);
    window.addEventListener("appinstalled", complete);
    if (import.meta.env.PROD)
      void import("virtual:pwa-register").then(({ registerSW }) => {
        if (cancelled) return;
        update.current = registerSW({
          onOfflineReady: () => setReady(true),
          onRegisteredSW: (_, registration) => {
            if (registration?.active) setReady(true);
          },
          onNeedRefresh: () => setWaiting(true),
          onRegisterError: () =>
            setMessage(
              "Offline preparation failed. Try reloading online; keep a private backup of your work.",
            ),
        });
      });
    return () => {
      cancelled = true;
      window.removeEventListener("online", connection);
      window.removeEventListener("offline", connection);
      window.removeEventListener("beforeinstallprompt", offer);
      window.removeEventListener("appinstalled", complete);
    };
  }, []);
  return (
    <>
      {!online && (
        <output className="offline-status">
          Offline — saved local learning still works. Online Fern and external research need a
          connection.
        </output>
      )}
      {parent && (
        <section className="privacy-panel pwa-controls">
          <div>
            <h2>Install & offline learning</h2>
            <p>
              {installed
                ? "Running as a standalone installed app."
                : ready
                  ? "Learning assets are ready for offline use on this browser."
                  : "Open the published app online once to prepare offline assets."}
            </p>
            {install && !installed ? (
              <button
                className="primary"
                onClick={() => {
                  void install
                    .prompt()
                    .then(() => install.userChoice)
                    .then((choice) => {
                      setMessage(
                        choice.outcome === "accepted"
                          ? "Installation accepted; the browser will finish installation."
                          : "Installation dismissed. You can continue in the browser.",
                      );
                      setInstall(null);
                    });
                }}
              >
                Install Little Minds
              </button>
            ) : (
              <p>
                Use your browser’s install menu. On iPhone/iPad, open the published HTTPS address in
                Safari, tap Share, then Add to Home Screen. Installation is not available inside the
                preview frame.
              </p>
            )}
            {waiting && (
              <section aria-live="polite">
                <p>
                  An update is ready. Finish and save any writing first. Updating reloads this page.
                </p>
                <button
                  className="primary"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Reload to update Little Minds now? Keep a backup of important work.",
                      )
                    )
                      void update.current?.(true);
                  }}
                >
                  Apply update & reload
                </button>
              </section>
            )}
            <p>
              Profiles and work remain in this browser. Clearing browser data or changing
              device/address does not transfer them; export a private backup. AI requests are never
              cached for offline replay.
            </p>
            {message && <output>{message}</output>}
          </div>
        </section>
      )}
    </>
  );
}
