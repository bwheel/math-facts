// The only code that knows which platform the game runs on: a web browser, or
// the Linux desktop app (Tauri 2, see src-tauri/). The rest of the game asks
// this module and never checks for Tauri itself.
//
// The desktop app turns on Tauri's global API (withGlobalTauri), so this uses
// window.__TAURI__ and the game needs no npm runtime packages.

/**
 * The parts of Tauri's global API the game uses.
 * @typedef {{ close(): Promise<void>, isFullscreen(): Promise<boolean>, setFullscreen(on: boolean): Promise<void> }} TauriWindow
 * @typedef {{ window: { getCurrentWindow(): TauriWindow } }} TauriGlobal
 */

/** @type {TauriGlobal | undefined} */
const tauri = typeof window === 'undefined' ? undefined : /** @type {any} */ (window).__TAURI__;

/** True in the desktop app. The Quit button and the Fullscreen switch only show there. */
export const isDesktop = Boolean(tauri?.window);

const appWindow = () => tauri.window.getCurrentWindow();

/** Closes the desktop app. Progress is already saved. */
export async function quit() {
  if (isDesktop) await appWindow().close();
}

/** Whether the desktop window is fullscreen (always false in the browser). */
export async function isFullscreen() {
  return isDesktop ? appWindow().isFullscreen() : false;
}

/** Turns the desktop window's fullscreen on or off. The window remembers it between launches. */
export async function setFullscreen(on) {
  if (isDesktop) await appWindow().setFullscreen(on);
}

/**
 * Browser only: registers the service worker (made by
 * scripts/build-service-worker.mjs), so the game can be installed and played
 * offline. Off in the dev server and the desktop app. Service workers only run
 * over https or on localhost; elsewhere the game still runs, just not offline.
 */
export function registerOffline() {
  if (isDesktop || !import.meta.env?.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* plain http, or storage blocked: play online only */
    });
  });
}
