import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function NewProject() {
  const nav = useNavigate();
  const [f, setF] = useState({ title: '', description: '', techStack: '', liveLink: '', githubLink: '' });
  const [images, setImages] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v));
    images.forEach((img) => fd.append('images', img));
    try {
      await api.post('/projects', fd);
      nav('/');
    } catch (ex) {
      setErr(ex.response?.data?.message || 'Upload failed');
      setBusy(false);
    }
  };

  return (
    <form className="card auth-form wide" onSubmit={submit}>
      <h2>Share a project</h2>
      {err && <p className="error">{err}</p>}
      <input placeholder="Project title" value={f.title} onChange={set('title')} required />
      <textarea rows="5" placeholder="What does it do? What problem does it solve?" value={f.description} onChange={set('description')} required />
      <input placeholder="Tech stack, separated by commas (React, Node.js, MongoDB)" value={f.techStack} onChange={set('techStack')} />
      <input placeholder="Live demo link (optional)" value={f.liveLink} onChange={set('liveLink')} />
      <input placeholder="GitHub link (optional)" value={f.githubLink} onChange={set('githubLink')} />
      <label className="muted">Screenshots (up to 4 images)
        <input type="file" accept="image/*" multiple onChange={(e) => setImages([...e.target.files].slice(0, 4))} />
      </label>
      <button className="btn" disabled={busy}>{busy ? 'Posting...' : 'Post project'}</button>
    </form>
  );
}
