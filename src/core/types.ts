export type BuiltInAppId = 'files' | 'settings' | 'terminal' | 'about' | 'webapps';
export type AppId = BuiltInAppId | `web:${string}`;
export type WebAppMode = 'embedded' | 'standalone' | 'shortcut';

export interface AppDefinition {
  id: AppId; title: string; description: string; icon: string;
  defaultWidth: number; defaultHeight: number; url?: string;
  mode?: WebAppMode; isBuiltIn?: boolean;
}
export interface WindowState {
  id: string; appId: AppId; title: string; x: number; y: number;
  width: number; height: number; minimized: boolean; maximized: boolean;
  zIndex: number; previousBounds?: { x: number; y: number; width: number; height: number };
}
export type RuntimeStatus = 'unsupported' | 'available' | 'booting' | 'ready' | 'error';
