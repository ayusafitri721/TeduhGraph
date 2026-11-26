import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  Activity,
  Droplets,
  Home,
  Info,
  Menu,
  Network,
  Share2,
  Table2,
  Umbrella,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';

const NAV = [
  { to: '/', label: 'Beranda', icon: Home, end: true },
  { to: '/graph-editor', label: 'Graph Editor', icon: Network },
  { to: '/graph-structure', label: 'Representasi Graph', icon: Table2 },
  { to: '/shelter-finder', label: 'Cari Berteduh', icon: Umbrella },
  { to: '/activity', label: 'Aktivitas', icon: Activity },
  { to: '/about', label: 'Tentang', icon: Info },
];

function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <>
      <div
        className={`drawer-backdrop ${open ? 'visible' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Navigasi utama">
        <div className="sidebar-logo" title="TeduhGraph">
          <Share2 size={26} strokeWidth={1.8} />
        </div>
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <item.icon size={20} strokeWidth={1.8} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </aside>
    </>
  );
}

export function AppShell() {
  const { scenario, toggleRain } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <div className="main-column">
        <header className="topbar">
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setDrawerOpen(true)}
            aria-label="Buka menu navigasi"
          >
            <Menu size={18} />
          </button>
          <div className="brand">
            <span className="brand-mark">
              <Share2 size={24} strokeWidth={1.8} />
            </span>
            <div style={{ minWidth: 0 }}>
              <div className="brand-name">TeduhGraph</div>
              <div className="brand-subtitle">
                TransJakarta 1E · Pondok Labu → Blok M · Akses UPNVJ
              </div>
            </div>
          </div>
          <div className="topbar-spacer" />
          <div className="topbar-actions">
            <button
              type="button"
              role="switch"
              aria-checked={scenario.enabled}
              aria-label="Simulasi Hujan"
              onClick={toggleRain}
              className="badge"
              style={{
                background: scenario.enabled
                  ? 'rgba(143, 86, 6, 0.12)'
                  : 'var(--surface-raised)',
                color: scenario.enabled ? 'var(--amber)' : 'var(--text-secondary)',
                borderColor: scenario.enabled
                  ? 'rgba(143, 86, 6, 0.5)'
                  : 'var(--border-strong)',
              }}
            >
              <Droplets size={14} />
              <span className="rain-toggle-label">Simulasi Hujan</span>
              <span
                aria-hidden="true"
                style={{
                  width: 28,
                  height: 16,
                  borderRadius: 99,
                  background: scenario.enabled ? 'var(--amber)' : 'var(--border-strong)',
                  position: 'relative',
                  display: 'inline-block',
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    top: 2,
                    left: scenario.enabled ? 14 : 2,
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background: scenario.enabled ? '#ffffff' : 'var(--text-secondary)',
                    transition: 'left 0.18s ease',
                  }}
                />
              </span>
            </button>
          </div>
        </header>
        {scenario.enabled && (
          <div
            className="banner"
            style={{ borderRadius: 0, borderWidth: '0 0 1px 0', padding: '9px 28px' }}
            role="status"
          >
            <Droplets size={14} />
            <span>
              Simulasi: bukan status genangan real-time. Edge yang terganggu tidak
              dibahas sebagai kondisi lapangan.
            </span>
            {scenario.scenarioName && (
              <span className="badge badge-amber">{scenario.scenarioName}</span>
            )}
          </div>
        )}
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
