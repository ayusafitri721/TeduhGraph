import { useEffect, type ReactNode } from 'react';
import {
  AlertTriangle,
  Check,
  CircleAlert,
  Info,
  Network,
  Route,
  ShieldCheck,
  Unplug,
  X,
} from 'lucide-react';
import { useApp } from '../state/AppContext';
import type { GraphStats } from '../graph/stats';

export function Badge({
  children,
  tone = 'cyan',
}: {
  children: ReactNode;
  tone?: 'cyan' | 'amber' | 'purple' | 'green' | 'red' | 'neutral';
}) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function Modal({
  title,
  subtitle,
  onClose,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2>{title}</h2>
            {subtitle && <p className="card-subtitle">{subtitle}</p>}
          </div>
          <button
            type="button"
            className="btn btn-subtle btn-small"
            onClick={onClose}
            aria-label="Tutup dialog"
          >
            <X size={16} />
          </button>
        </div>
        {children}
        {footer && <div className="modal-actions">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Konfirmasi',
  onCancel,
  onConfirm,
}: {
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="btn btn-subtle" onClick={onCancel}>
            Batal
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="secondary">{message}</p>
    </Modal>
  );
}

function ToastItem({ id, message, tone }: { id: string; message: string; tone: string }) {
  const { dismissToast } = useApp();
  useEffect(() => {
    const timer = window.setTimeout(() => dismissToast(id), 3800);
    return () => window.clearTimeout(timer);
  }, [id, dismissToast]);

  const Icon = tone === 'success' ? Check : tone === 'error' ? CircleAlert : Info;
  return (
    <div className={`toast toast-${tone}`} role="status">
      <Icon size={16} />
      <span>{message}</span>
      <button type="button" onClick={() => dismissToast(id)} aria-label="Tutup notifikasi">
        <X size={14} />
      </button>
    </div>
  );
}

export function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} {...toast} />
      ))}
    </div>
  );
}

export function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="empty-state">
      <Network size={26} />
      <p>{message}</p>
      {action}
    </div>
  );
}

export function StatCards({ stats }: { stats: GraphStats }) {
  const items = [
    {
      label: 'Vertex',
      value: stats.vertexCount,
      icon: <Network size={18} />,
    },
    {
      label: 'Edge (Graph dasar)',
      value: stats.edgeCount,
      icon: <Route size={18} />,
    },
    {
      label: 'Edge aktif',
      value: stats.activeEdgeCount,
      icon: <Check size={18} />,
    },
    {
      label: 'Edge terganggu',
      value: stats.disruptedEdgeCount,
      icon: <Unplug size={18} />,
    },
    {
      label: 'Terlindung terverifikasi',
      value: stats.verifiedShelterCount,
      icon: <ShieldCheck size={18} />,
    },
  ];

  return (
    <div className="stats-grid">
      {items.map((item) => (
        <div className="stat-card" key={item.label}>
          <span className="stat-icon">{item.icon}</span>
          <div>
            <div className="stat-value">{item.value}</div>
            <div className="stat-label">{item.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function WarningNote({ children }: { children: ReactNode }) {
  return (
    <p className="caption" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <AlertTriangle size={13} /> {children}
    </p>
  );
}
