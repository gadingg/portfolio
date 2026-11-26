import type { CSSProperties, ReactNode } from 'react';
import { defaultPalette as palette } from '@/lib/public-palette';
import '@/components/admin/admin-controls.css';

const theme = {
  '--bg': palette.canvas,
  '--bg-hero': palette.canvas,
  '--admin-bg': palette.canvas,
  '--admin-card': palette.surface,
  '--admin-card-border': palette.line,
  '--admin-sidebar-bg': palette.canvas,
  '--surface': palette.surface,
  '--ink': palette.ink,
  '--muted': palette.secondary,
  '--border': palette.line,
  '--border-strong': palette.controlLine,
  '--wm-control': palette.controlLine,
  '--amber': '#d9a64b',
  '--admin-accent-text': '#0c0e10',
  '--admin-accent-gradient': 'linear-gradient(135deg, #d9a64b, #f0be67)',
} as CSSProperties;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className="admin-theme" style={theme}>{children}</div>;
}
