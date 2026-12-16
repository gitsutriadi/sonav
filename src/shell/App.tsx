import { useEffect, useState } from 'react';
import { Folder, Info, Settings, Terminal, X, Minus, Maximize2, Smartphone, Monitor, WifiOff, Globe, Power, AppWindow } from 'lucide-react';
import { builtInApps } from '../core/apps';
import { useSystemStore } from '../core/store';
import { detectCapabilities, type BrowserCapabilities } from '../services/capabilities';
import { bootWebContainer } from '../runtime/webcontainer';
import { AppContent } from './AppContent';
import type { AppDefinition, AppId } from '../core/types';
const iconMap = { files: Folder, terminal: Terminal, settings: Settings, about: Info, webapps: Globe } as const;
export function App() {
  const [menuOpen, setMenuOpen] = useState(false); const [caps, setCaps] = useState<BrowserCapabilities | null>(null);
  const windows = useSystemStore(s => s.windows); const activeWindowId = useSystemStore(s => s.activeWindowId);
  const installedApps = useSystemStore(s => s.installedApps); const openApp = useSystemStore(s => s.openApp);
  const closeWindow = useSystemStore(s => s.closeWindow); const focusWindow = useSystemStore(s => s.focusWindow);
  const minimizeWindow = useSystemStore(s => s.minimizeWindow); const toggleMaximize = useSystemStore(s => s.toggleMaximize);
  const hydrateApps = useSystemStore(s => s.hydrateApps); const installWebApp = useSystemStore(s => s.installWebApp);
  const removeWebApp = useSystemStore(s => s.removeWebApp); const runtimeStatus = useSystemStore(s => s.runtimeStatus);
  const runtimeMessage = useSystemStore(s => s.runtimeMessage); const setRuntime = useSystemStore(s => s.setRuntime);
  useEffect(() => { detectCapabilities().then(setCaps); void hydrateApps(); }, [hydrateApps]);
  const startRuntime = async () => { try { await bootWebContainer(setRuntime); } catch { /* runtime adapter stores diagnostics */ } };
  const apps: AppDefinition[] = [...builtInApps, ...installedApps];
  const getIcon = (id: AppId) => id.startsWith('web:') ? Globe : iconMap[id as keyof typeof iconMap] ?? AppWindow;
  const openExternalApp = (id: AppId) => { const app = installedApps.find(item => item.id === id); if (app?.mode === 'shortcut' || app?.mode === 'standalone') { window.open(app.url, '_blank', 'noopener,noreferrer'); return; } openApp(id); };
  return <main className="desktop">
    <div className="desktop-top"><div className="brand"><span className="brand-mark">S</span><strong>SONav Web</strong></div><div className="top-status"><WifiOff size={14}/> Local session <span className="status-dot"/></div></div>
    <section className="desktop-workspace" onClick={() => setMenuOpen(false)}>
      <div className="desktop-shortcuts">
        {builtInApps.map(app => { const Icon = getIcon(app.id); return <button className="desktop-shortcut" key={app.id} onClick={e => { e.stopPropagation(); openApp(app.id); }}><span><Icon size={25}/></span><small>{app.title}</small></button>; })}
        {installedApps.map(app => <button className="desktop-shortcut" key={app.id} onClick={e => { e.stopPropagation(); openExternalApp(app.id); }}><span><Globe size={25}/></span><small>{app.title}</small></button>)}
      </div>
      {windows.filter(w => !w.minimized).map(win => { const Icon = getIcon(win.appId); return <section className={`app-window ${activeWindowId === win.id ? 'active' : ''} ${win.maximized ? 'maximized' : ''}`} key={win.id} style={{ zIndex: win.zIndex, left: win.maximized ? 0 : undefined, top: win.maximized ? 0 : undefined, width: win.maximized ? '100%' : undefined, height: win.maximized ? '100%' : undefined }} onPointerDown={() => focusWindow(win.id)}>
        <header className="window-titlebar"><div className="window-title"><Icon size={15}/>{win.title}</div><div className="window-actions"><button aria-label="Minimize" onClick={() => minimizeWindow(win.id)}><Minus size={14}/></button><button aria-label={win.maximized ? 'Restore' : 'Maximize'} onClick={() => toggleMaximize(win.id)}><Maximize2 size={13}/></button><button aria-label="Close" onClick={() => closeWindow(win.id)}><X size={15}/></button></div></header>
        <div className="window-content"><AppContent appId={win.appId} capabilities={caps} runtimeStatus={runtimeStatus} runtimeMessage={runtimeMessage} installedApps={installedApps} onStartRuntime={startRuntime} onInstallWebApp={installWebApp} onRemoveWebApp={removeWebApp} onOpenApp={openExternalApp}/></div>
      </section>; })}
    </section>
    {menuOpen && <div className="start-menu"><div className="start-menu-heading">SONav applications</div>{apps.map(app => { const Icon = getIcon(app.id); return <button key={app.id} onClick={() => { openExternalApp(app.id); setMenuOpen(false); }}><Icon size={18}/><span><strong>{app.title}</strong><small>{app.description}</small></span></button>; })}<div className="start-menu-footer"><span>SONav Web · Preview</span><Power size={16}/></div></div>}
    <footer className="taskbar"><button className="start-button" onClick={() => setMenuOpen(v => !v)}><span className="brand-mark">S</span><span>Start</span></button><div className="taskbar-apps">{windows.map(win => <button className={activeWindowId === win.id ? 'task-active' : ''} key={win.id} onClick={() => win.minimized ? openApp(win.appId) : focusWindow(win.id)}>{win.title}</button>)}</div><div className="taskbar-tray">{caps?.touch ? <Smartphone size={16}/> : <Monitor size={16}/>}<span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></div></footer>
  </main>;
}
