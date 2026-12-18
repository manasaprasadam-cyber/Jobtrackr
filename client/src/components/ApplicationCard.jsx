const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

export default function ApplicationCard({ app, onEdit, onDelete, onStatusChange }) {
  return (
    <div className="card">
      <div className="card-head">
        <div>
          <h3>{app.company}</h3>
          <p className="muted">{app.role}</p>
        </div>
        <span className={`badge status-${app.status}`}>{app.status}</span>
      </div>

      <p className="muted small">
        Applied: {new Date(app.appliedDate).toLocaleDateString()}
      </p>
      {app.notes && <p className="small">{app.notes}</p>}
      {app.jobLink && (
        <a className="small" href={app.jobLink} target="_blank" rel="noreferrer">
          Job link
        </a>
      )}

      <div className="card-actions">
        <select
          value={app.status}
          onChange={(e) => onStatusChange(app, e.target.value)}
          aria-label="Change status"
        >
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button className="btn btn-outline" onClick={() => onEdit(app)}>Edit</button>
        <button className="btn btn-danger" onClick={() => onDelete(app)}>Delete</button>
      </div>
    </div>
  );
}
