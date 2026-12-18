const ITEMS = ['Applied', 'Interview', 'Offer', 'Rejected'];

export default function StatsBar({ stats }) {
  if (!stats) return null;
  return (
    <div className="stats">
      <div className="stat">
        <strong>{stats.total}</strong>
        <span>Total</span>
      </div>
      {ITEMS.map((s) => (
        <div key={s} className={`stat status-${s}`}>
          <strong>{stats[s]}</strong>
          <span>{s}</span>
        </div>
      ))}
    </div>
  );
}
