import { useState } from 'react';
import { getError } from '../api/axios.js';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10));

export default function ApplicationForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    company: initial?.company || '',
    role: initial?.role || '',
    status: initial?.status || 'Applied',
    appliedDate: toDateInput(initial?.appliedDate),
    jobLink: initial?.jobLink || '',
    notes: initial?.notes || '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Frontend validation
  const validate = () => {
    const e = {};
    if (!form.company.trim()) e.company = 'Company is required';
    if (!form.role.trim()) e.role = 'Role is required';
    if (form.jobLink && !/^https?:\/\/.+\..+/.test(form.jobLink)) e.jobLink = 'Enter a valid URL (https://...)';
    if (form.notes.length > 1000) e.notes = 'Notes max 1000 characters';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    setServerError('');
    try {
      await onSubmit(form);
    } catch (err) {
      setServerError(getError(err));
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <form className="modal" onSubmit={handleSubmit} noValidate>
        <h2>{initial ? 'Edit Application' : 'Add Application'}</h2>

        <label>Company *</label>
        <input name="company" value={form.company} onChange={change} />
        {errors.company && <p className="error">{errors.company}</p>}

        <label>Role *</label>
        <input name="role" value={form.role} onChange={change} />
        {errors.role && <p className="error">{errors.role}</p>}

        <div className="row">
          <div>
            <label>Status</label>
            <select name="status" value={form.status} onChange={change}>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Applied date</label>
            <input type="date" name="appliedDate" value={form.appliedDate} onChange={change} />
          </div>
        </div>

        <label>Job link</label>
        <input name="jobLink" value={form.jobLink} onChange={change} placeholder="https://..." />
        {errors.jobLink && <p className="error">{errors.jobLink}</p>}

        <label>Notes</label>
        <textarea name="notes" rows="3" value={form.notes} onChange={change} />
        {errors.notes && <p className="error">{errors.notes}</p>}

        {serverError && <p className="error">{serverError}</p>}

        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
}
