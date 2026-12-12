import { useRegisterSW } from 'virtual:pwa-register/react';

/**
 * Offers new versions instead of reloading under the player. Progress is saved
 * on every change, so reloading is always safe; it is just never forced.
 */
export function UpdatePrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!offlineReady && !needRefresh) return null;
  const close = () => {
    setOfflineReady(false);
    setNeedRefresh(false);
  };
  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-[408px] items-center gap-2 rounded-xl border border-line bg-card-hi py-1.5 pr-1.5 pl-4 text-sm shadow-lg"
    >
      <span className="flex-1">{needRefresh ? 'A new version is ready.' : 'Ready to use offline.'}</span>
      {needRefresh && (
        <button type="button" className="tap rounded-lg bg-blood px-3 font-semibold text-white" onClick={() => void updateServiceWorker(true)}>
          Reload
        </button>
      )}
      <button type="button" className="tap rounded-lg px-3 text-mute" onClick={close}>
        Dismiss
      </button>
    </div>
  );
}
