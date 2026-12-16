import type { AppDefinition } from './types';
export const builtInApps: AppDefinition[] = [
  { id: 'files', title: 'Files', description: 'Browse local SONav files', icon: 'folder', defaultWidth: 760, defaultHeight: 500, isBuiltIn: true },
  { id: 'terminal', title: 'Terminal', description: 'Node.js development runtime', icon: 'terminal', defaultWidth: 760, defaultHeight: 460, isBuiltIn: true },
  { id: 'settings', title: 'Settings', description: 'Configure your environment', icon: 'settings', defaultWidth: 680, defaultHeight: 480, isBuiltIn: true },
  { id: 'about', title: 'About SONav', description: 'System information', icon: 'info', defaultWidth: 520, defaultHeight: 360, isBuiltIn: true },
  { id: 'webapps', title: 'Web Apps', description: 'Install and manage websites as SONav apps', icon: 'globe', defaultWidth: 720, defaultHeight: 540, isBuiltIn: true }
];
