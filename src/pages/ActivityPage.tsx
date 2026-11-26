import { useState } from 'react';
import {
  Activity,
  ArrowRight,
  ChevronDown,
  CloudRain,
  Flag,
  MapPin,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../state/AppContext';
import { Badge, ConfirmDialog, EmptyState } from '../components/ui';
import {
  ACTIVITY_LABELS,
  activityGroup,
  formatTime,
} from '../utils/labels';
import type { ActivityFilter, ActivityType } from '../types';

const FILTERS: Array<{ id: ActivityFilter; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'vertex', label: 'Vertex' },
  { id: 'edge', label: 'Edge' },
  { id: 'rain', label: 'Mode Hujan' },
  { id: 'scenario', label: 'Skenario' },
];

export function ActivityPage() {
  const { activities, stats, scenario, resetScenario } = useApp();
  const [filter, setFilter] = useState<ActivityFilter>('all');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const visible = activities.filter((entry) => {
    const matchesFilter = filter === 'all' || activityGroup(entry.type) === filter;
    const haystack = `${entry.title} ${entry.detail} ${entry.vertexIds.join(' ')} ${entry.edgeIds.join(' ')}`.toLowerCase();
    return matchesFilter && haystack.includes(query.toLowerCase());
  });

  const iconFor = (type: ActivityType) => {
    const group = activityGroup(type);
    if (group === 'vertex') return <MapPin size={14} />;
    if (group === 'edge') return <ArrowRight size={14} />;
    if (group === 'rain') return <CloudRain size={14} />;
    return <Flag size={14} />;
  };

  return (
    <div className="stack">
      <div className="page-heading">
        <span className="kicker">Halaman 05 · Riwayat</span>
        <h1>Aktivitas &amp; Riwayat Perubahan</h1>
        <p>Lihat aktivitas dan perubahan struktur Graph yang benar-benar terjadi.</p>
      </div>

      <div className="grid-main">
        <section className="card">
          <div className="card-header">
            <div className="card-title">Log aktivitas</div>
            <Badge tone={scenario.enabled ? 'amber' : 'cyan'}>
              {scenario.enabled ? 'Mode Hujan aktif' : 'Kondisi dasar'}
            </Badge>
          </div>

          <div className="filter-row">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`btn btn-small ${filter === item.id ? 'btn-primary' : 'btn-subtle'}`}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="filter-row">
            <input
              className="search-input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama simpul atau edge"
              aria-label="Cari log aktivitas"
            />
          </div>

          {visible.length === 0 ? (
            <EmptyState message={activities.length === 0 ? 'Belum ada aktivitas.' : 'Tidak ada aktivitas yang cocok.'} />
          ) : (
            <ul className="timeline">
              {visible.map((entry) => {
                const group = activityGroup(entry.type);
                const isOpen = expanded === entry.id;
                return (
                  <li className="timeline-item" key={entry.id}>
                    <span className={`timeline-icon ${group}`}>{iconFor(entry.type)}</span>
                    <div>
                      <strong>{ACTIVITY_LABELS[entry.type]}</strong>
                      <p className="caption">{entry.detail}</p>
                      {(entry.before || entry.after) && (
                        <button
                          type="button"
                          className="btn btn-subtle btn-small"
                          style={{ marginTop: 6 }}
                          onClick={() => setExpanded(isOpen ? null : entry.id)}
                          aria-expanded={isOpen}
                        >
                          <ChevronDown size={13} /> Detail sebelum → sesudah
                        </button>
                      )}
                      {isOpen && (
                        <div className="diff-grid" style={{ marginTop: 8 }}>
                          <div>
                            <span className="caption">Sebelum</span>
                            <pre className="diff-pre">{entry.before ?? 'Belum ada data sebelumnya'}</pre>
                          </div>
                          <div>
                            <span className="caption">Sesudah</span>
                            <pre className="diff-pre">{entry.after ?? 'Belum ada data sesudahnya'}</pre>
                          </div>
                        </div>
                      )}
                    </div>
                    <span className="timeline-time">{formatTime(entry.timestamp)}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="stack">
          <section className="card">
            <div className="card-header">
              <div className="card-title">Ringkasan terkini</div>
              <Activity size={17} className="muted" />
            </div>
            <dl className="detail-grid">
              <dl className="detail-row">
                <dt>Total operasi</dt>
                <dd className="tabular">{activities.length}</dd>
              </dl>
              <dl className="detail-row">
                <dt>Edge aktif</dt>
                <dd className="tabular">{stats.activeEdgeCount}</dd>
              </dl>
              <dl className="detail-row">
                <dt>Edge terganggu</dt>
                <dd className="tabular" style={{ color: 'var(--red)' }}>
                  {stats.disruptedEdgeCount}
                </dd>
              </dl>
              <dl className="detail-row">
                <dt>Vertex</dt>
                <dd className="tabular">{stats.vertexCount}</dd>
              </dl>
            </dl>
          </section>

          <section className="card">
            <div className="card-title">Reset skenario</div>
            <p className="secondary" style={{ marginTop: 8 }}>
              Mengembalikan Mode Hujan dan overlay gangguan ke kondisi dasar. Vertex dan
              Edge buatan pengguna tidak dihapus.
            </p>
            <button
              type="button"
              className="btn btn-danger btn-small"
              style={{ marginTop: 12 }}
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={14} /> Reset skenario
            </button>
          </section>

          <section className="card">
            <div className="card-title">Catatan penggunaan</div>
            <p className="caption" style={{ marginTop: 8 }}>
              Log berasal dari operasi nyata pada sesi ini dan disimpan di localStorage.
              Gunakan sebagai bukti pengujian, bukan sebagai data cuaca real-time.
            </p>
          </section>
        </div>
      </div>

      {confirmReset && (
        <ConfirmDialog
          title="Reset skenario"
          confirmLabel="Reset skenario"
          onCancel={() => setConfirmReset(false)}
          onConfirm={() => {
            resetScenario();
            setConfirmReset(false);
          }}
          message="Mode Hujan akan dimatikan dan seluruh gangguan simulasi dihapus. Data Graph dasar tetap dipertahankan."
        />
      )}
    </div>
  );
}
