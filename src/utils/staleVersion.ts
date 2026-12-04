/**
 * After a new version is deployed (or rebuilt), a page that stayed open still
 * asks for the old file names, which no longer exist: paintings stay blank
 * and exhibits fail to load. Reloading once fetches the new version. The flag
 * prevents a reload loop when a file is really missing.
 */
const FLAG = 'museum-reloaded-for-new-version';

export function reloadForNewVersion() {
  if (sessionStorage.getItem(FLAG)) return false;
  sessionStorage.setItem(FLAG, '1');
  location.reload();
  return true;
}

/** Vite reports failed lazy chunks with this event; the flag clears once the page has run a while. */
export function watchForNewVersion() {
  window.addEventListener('vite:preloadError', (event) => {
    if (reloadForNewVersion()) event.preventDefault();
  });
  setTimeout(() => sessionStorage.removeItem(FLAG), 30_000);
}
