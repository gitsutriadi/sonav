export interface BrowserCapabilities {
  serviceWorker: boolean; indexedDB: boolean; opfs: boolean;
  sharedArrayBuffer: boolean; crossOriginIsolated: boolean;
  webAssembly: boolean; touch: boolean;
}
export async function detectCapabilities(): Promise<BrowserCapabilities> {
  let opfs = false;
  try { opfs = Boolean(navigator.storage && 'getDirectory' in navigator.storage); } catch { opfs = false; }
  return {
    serviceWorker: 'serviceWorker' in navigator, indexedDB: 'indexedDB' in window,
    opfs, sharedArrayBuffer: 'SharedArrayBuffer' in window,
    crossOriginIsolated: window.crossOriginIsolated === true,
    webAssembly: typeof WebAssembly !== 'undefined', touch: navigator.maxTouchPoints > 0
  };
}
