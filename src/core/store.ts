import { create } from 'zustand';
import type { AppDefinition, AppId, RuntimeStatus, WindowState } from './types';
import { builtInApps } from './apps';
import { readSetting, saveSetting } from '../services/storage';
interface SystemState {
  windows: WindowState[]; activeWindowId: string | null; installedApps: AppDefinition[];
  runtimeStatus: RuntimeStatus; runtimeMessage: string;
  hydrateApps: () => Promise<void>; installWebApp: (app: AppDefinition) => Promise<void>;
  removeWebApp: (appId: AppId) => Promise<void>; openApp: (appId: AppId) => void;
  closeWindow: (id: string) => void; focusWindow: (id: string) => void;
  minimizeWindow: (id: string) => void; toggleMaximize: (id: string) => void;
  setRuntime: (status: RuntimeStatus, message?: string) => void;
}
let nextZ = 1;
const allApps = (installed: AppDefinition[]) => [...builtInApps, ...installed];
export const useSystemStore = create<SystemState>((set, get) => ({
  windows: [], activeWindowId: null, installedApps: [], runtimeStatus: 'unsupported', runtimeMessage: 'Runtime has not been checked.',
  hydrateApps: async () => {
    try { const saved = await readSetting<AppDefinition[]>('installed-web-apps'); if (Array.isArray(saved)) set({ installedApps: saved.filter(app => app.id.startsWith('web:') && typeof app.url === 'string') }); }
    catch (error) { console.warn('Could not load installed apps', error); }
  },
  installWebApp: async app => { const installed = [...get().installedApps.filter(item => item.id !== app.id), app]; await saveSetting('installed-web-apps', installed); set({ installedApps: installed }); },
  removeWebApp: async appId => {
    const installed = get().installedApps.filter(app => app.id !== appId); await saveSetting('installed-web-apps', installed);
    set(state => ({ installedApps: installed, windows: state.windows.filter(win => win.appId !== appId), activeWindowId: state.windows.find(win => win.appId === appId)?.id === state.activeWindowId ? null : state.activeWindowId }));
  },
  openApp: appId => {
    const existing = get().windows.find(w => w.appId === appId);
    if (existing) { set(state => ({ windows: state.windows.map(w => w.id === existing.id ? { ...w, minimized: false, zIndex: ++nextZ } : w), activeWindowId: existing.id })); return; }
    const app = allApps(get().installedApps).find(a => a.id === appId); if (!app) return;
    const id = `${appId}-${crypto.randomUUID()}`; const offset = (get().windows.length % 8) * 26;
    const win: WindowState = { id, appId, title: app.title, x: 80 + offset, y: 54 + offset, width: app.defaultWidth, height: app.defaultHeight, minimized: false, maximized: false, zIndex: ++nextZ };
    set(state => ({ windows: [...state.windows, win], activeWindowId: id }));
  },
  closeWindow: id => set(state => { const windows = state.windows.filter(w => w.id !== id); const active = state.activeWindowId === id ? [...windows].filter(w => !w.minimized).sort((a,b) => b.zIndex-a.zIndex)[0]?.id ?? null : state.activeWindowId; return { windows, activeWindowId: active }; }),
  focusWindow: id => set(state => ({ windows: state.windows.map(w => w.id === id ? { ...w, zIndex: ++nextZ, minimized: false } : w), activeWindowId: id })),
  minimizeWindow: id => set(state => { const windows = state.windows.map(w => w.id === id ? { ...w, minimized: true } : w); const active = state.activeWindowId === id ? windows.filter(w => !w.minimized).sort((a,b) => b.zIndex-a.zIndex)[0]?.id ?? null : state.activeWindowId; return { windows, activeWindowId: active }; }),
  toggleMaximize: id => set(state => ({ windows: state.windows.map(w => { if (w.id !== id) return w; if (w.maximized && w.previousBounds) return { ...w, ...w.previousBounds, maximized: false, previousBounds: undefined }; return { ...w, previousBounds: { x:w.x, y:w.y, width:w.width, height:w.height }, x:0, y:0, width:window.innerWidth, height:window.innerHeight-96, maximized:true, zIndex:++nextZ }; }), activeWindowId: id })),
  setRuntime: (runtimeStatus, runtimeMessage = '') => set({ runtimeStatus, runtimeMessage })
}));
