export default function StatCard({ title, value, helper, accent = 'primary' }) {
  return (
    <article className={`card stat-card stat-card-${accent} h-100 border-0 shadow-sm`}>
      <div className="card-body">
        <p className="text-uppercase small fw-semibold text-secondary mb-2">{title}</p>
        <p className="display-6 fw-bold mb-1">{value}</p>
        <p className="small text-secondary mb-0">{helper}</p>
      </div>
    </article>
  );
}
