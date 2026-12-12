import { useRegisterSW } from 'virtual:pwa-register/react';

/**
 * Registers the service worker. With `registerType: 'autoUpdate'` a new
 * version installs, takes over and reloads the page by itself; progress is
 * saved on every change, so nothing is lost. The only thing said out loud is
 * the first time the whole app is cached and ready to use offline.
 */
export function OfflineReady() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
  } = useRegisterSW({ immediate: true });

  if (!offlineReady) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-[calc(84px+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-[408px] items-center gap-2 rounded-xl border border-emerald/70 bg-card-hi py-1.5 pr-1.5 pl-4 text-sm shadow-lg"
    >
      <span className="flex-1">Ready to use offline.</span>
      <button type="button" className="tap rounded-lg px-3 text-mute" onClick={() => setOfflineReady(false)}>
        Dismiss
      </button>
    </div>
  );
}
