export function GraphLegend() {
  return (
    <div className="legend" aria-label="Legenda Graph">
      <span className="legend-item">
        <i className="legend-line" /> Rute 1E
      </span>
      <span className="legend-item">
        <i className="legend-line walk" /> Akses jalan kaki
      </span>
      <span className="legend-item">
        <i className="legend-line disrupted" /> Ruas terganggu
      </span>
      <span className="legend-item">
        <i className="legend-dot" /> Simpul terpilih
      </span>
      <span className="legend-item">
        <i className="legend-dot campus" /> Kampus
      </span>
    </div>
  );
}
