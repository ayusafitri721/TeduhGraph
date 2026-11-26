import type {
  ActivityType,
  ConnectionType,
  ShelterStatus,
  VerificationStatus,
  VertexCategory,
} from '../types';

export const CATEGORY_LABELS: Record<VertexCategory, string> = {
  bus_stop: 'Halte',
  campus: 'Kampus',
  transfer: 'Titik transfer',
  pedestrian_access: 'Akses pejalan kaki',
  landmark: 'Landmark',
};

export const SHELTER_LABELS: Record<ShelterStatus, string> = {
  yes: 'Ya',
  no: 'Tidak',
  unknown: 'Belum diverifikasi',
};

export const VERIFICATION_LABELS: Record<VerificationStatus, string> = {
  verified: 'Terverifikasi',
  needs_verification: 'Perlu verifikasi',
  simulated: 'Data simulasi',
};

export const CONNECTION_LABELS: Record<ConnectionType, string> = {
  bus_1e: 'Segmen bus 1E',
  pedestrian_access: 'Akses pejalan kaki',
  transfer: 'Transfer',
  simulated: 'Koneksi simulasi',
};

export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  vertex_add: 'Vertex ditambahkan',
  vertex_remove: 'Vertex dihapus',
  vertex_update: 'Vertex diperbarui',
  vertex_move: 'Posisi Vertex diubah',
  edge_add: 'Edge ditambahkan',
  edge_remove: 'Edge dihapus',
  edge_disrupt: 'Edge ditandai terganggu',
  edge_restore: 'Edge dipulihkan',
  rain_on: 'Mode Hujan dinyalakan',
  rain_off: 'Mode Hujan dimatikan',
  scenario_apply: 'Skenario diterapkan',
  scenario_reset: 'Skenario direset',
  seed_load: 'Data contoh dimuat',
  undo: 'Operasi dibatalkan',
};

export function activityGroup(type: ActivityType): 'vertex' | 'edge' | 'rain' | 'scenario' {
  if (type.startsWith('vertex')) return 'vertex';
  if (type.startsWith('edge')) return 'edge';
  if (type === 'rain_on' || type === 'rain_off') return 'rain';
  return 'scenario';
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString('id-ID', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}
