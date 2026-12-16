import { useMemo, useState, type FormEvent } from 'react';
import { ExternalLink, Globe, Plus, Trash2, AppWindow, ShieldAlert } from 'lucide-react';
import type { AppDefinition, WebAppMode } from '../core/types';
interface Props { apps: AppDefinition[]; onInstall: (app: AppDefinition) => Promise<void>; onRemove: (id: AppDefinition['id']) => Promise<void>; onOpen: (id: AppDefinition['id']) => void; }
function normalizeUrl(input: string): URL {
  const candidate = /^[a-zA-Z][a-zA-Z\d+.-]*:\/\//.test(input.trim()) ? input.trim() : `https://${input.trim()}`;
  const url = new URL(candidate);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Hanya alamat HTTP dan HTTPS yang didukung.');
  if (!url.hostname || !url.hostname.includes('.')) throw new Error('Masukkan nama domain yang valid.');
  return url;
}
export function WebAppsPanel({ apps, onInstall, onRemove, onOpen }: Props) {
  const [url, setUrl] = useState(''); const [name, setName] = useState(''); const [mode, setMode] = useState<WebAppMode>('embedded');
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const sorted = useMemo(() => [...apps].sort((a,b) => a.title.localeCompare(b.title)), [apps]);
  async function addApp(event: FormEvent) {
    event.preventDefault(); setError('');
    try {
      const parsed = normalizeUrl(url); const title = name.trim() || parsed.hostname.replace(/^www\./, '');
      const id = `web:${parsed.origin}${parsed.pathname}` as const; setBusy(true);
      await onInstall({ id, title, description: parsed.href, icon: 'globe', defaultWidth: 900, defaultHeight: 620, url: parsed.href, mode, isBuiltIn: false });
      setUrl(''); setName('');
    } catch (err) { setError(err instanceof Error ? err.message : 'URL tidak valid.'); } finally { setBusy(false); }
  }
  return <div className="panel webapps-panel">
    <div className="panel-heading"><div><h2>Web App Library</h2><p className="muted">Tambahkan website sebagai aplikasi SONav.</p></div><span className="webapps-count">{apps.length} installed</span></div>
    <form className="webapp-form" onSubmit={addApp}>
      <label>Website URL<input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://example.com" type="text" inputMode="url" autoComplete="url" required /></label>
      <label>Nama aplikasi <span className="optional">(opsional)</span><input value={name} onChange={e => setName(e.target.value)} placeholder="Nama aplikasi" /></label>
      <label>Mode pembukaan<select value={mode} onChange={e => setMode(e.target.value as WebAppMode)}><option value="embedded">Embedded — di jendela SONav</option><option value="standalone">Standalone — tab browser baru</option><option value="shortcut">Shortcut — browser eksternal</option></select></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="primary-button" type="submit" disabled={busy || !url.trim()}><Plus size={16}/>{busy ? 'Menyimpan…' : 'Add Web App'}</button>
    </form>
    <div className="webapp-warning"><ShieldAlert size={17}/><span>Website dapat menolak iframe. Jika tampil kosong atau diblokir, ubah mode ke Standalone atau Shortcut. SONav tidak mengubah website menjadi PWA sungguhan.</span></div>
    <h3 className="section-title">Installed web apps</h3>
    {sorted.length === 0 ? <div className="webapps-empty"><Globe size={30}/><strong>Belum ada aplikasi tambahan</strong><span>Masukkan URL website di atas untuk memulai.</span></div> : <div className="webapp-list">{sorted.map(app => <div className="webapp-row" key={app.id}>
      <span className="webapp-icon"><Globe size={19}/></span><span className="webapp-meta"><strong>{app.title}</strong><small>{app.url}</small><small>Mode: {app.mode}</small></span>
      <button title="Open app" aria-label={`Buka ${app.title}`} onClick={() => onOpen(app.id)}><AppWindow size={16}/></button>
      <button title="Open in new tab" aria-label={`Buka ${app.title} di tab baru`} onClick={() => window.open(app.url, '_blank', 'noopener,noreferrer')}><ExternalLink size={16}/></button>
      <button title="Remove app" aria-label={`Hapus ${app.title}`} onClick={() => void onRemove(app.id)}><Trash2 size={16}/></button>
    </div>)}</div>}
  </div>;
}
