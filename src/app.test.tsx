// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from './App';

afterEach(() => cleanup());

describe('App shell', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('menampilkan Beranda dengan statistik yang dihitung dari Graph', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Akses UPNVJ dari koridor 1E' })).toBeTruthy();
    expect(screen.getAllByText('13').length).toBeGreaterThanOrEqual(3);
    expect(screen.getByRole('switch', { name: 'Simulasi Hujan' })).toBeTruthy();
  });

  it('navigasi antarhalaman dan toggle hujan tersinkron', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: 'Graph Editor' }));
    expect(screen.getByRole('heading', { name: 'Graph Editor' })).toBeTruthy();

    const toggle = screen.getByRole('switch', { name: 'Simulasi Hujan' });
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-checked')).toBe('true');
    expect(screen.getByText(/Simulasi: bukan status genangan real-time/)).toBeTruthy();

    fireEvent.click(screen.getByRole('link', { name: 'Representasi Graph' }));
    expect(screen.getByRole('heading', { name: 'Representasi Graph' })).toBeTruthy();
    expect(
      screen.getByRole('switch', { name: 'Simulasi Hujan' }).getAttribute('aria-checked'),
    ).toBe('true');
  });
});
