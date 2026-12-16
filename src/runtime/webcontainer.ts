import type { WebContainer } from '@webcontainer/api';
import type { RuntimeStatus } from '../core/types';
let instance: WebContainer | null = null;
/** WebContainers are opt-in. Review vendor terms and supported-browser requirements before production. */
export async function bootWebContainer(onStatus: (status: RuntimeStatus, message?: string) => void): Promise<WebContainer> {
  if (instance) return instance;
  if (!window.crossOriginIsolated || !('SharedArrayBuffer' in window)) {
    onStatus('unsupported', 'This browser context does not meet cross-origin isolation requirements.');
    throw new Error('WebContainers require cross-origin isolation and SharedArrayBuffer.');
  }
  onStatus('booting', 'Starting the Node.js runtime…');
  try {
    const { WebContainer } = await import('@webcontainer/api');
    instance = await WebContainer.boot(); onStatus('ready', 'Node.js runtime is ready.'); return instance;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown runtime error';
    onStatus('error', message); throw error;
  }
}
export function getWebContainer(): WebContainer | null { return instance; }
