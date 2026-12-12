import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function NewProject() {
  const nav = useNavigate();
  const [f, setF] = useState({ title: '', description: '', techStack: '', liveLink: '', githubLink: '' });
  const [images, setImages] = useState([]);
  const [screenRecordings, setScreenRecordings] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const addImages = (files) => {
    setImages((current) => {
      const next = [...current];
      files.forEach((file) => {
        const alreadySelected = next.some((item) => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified);
        if (!alreadySelected) next.push(file);
      });
      return next;
    });
    setErr('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v));
    images.forEach((img) => fd.append('images', img));
    screenRecordings.forEach((recording) => fd.append('screenRecordings', recording));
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
      <div className="project-upload-group">
        <label className="project-upload-label" htmlFor="project-images">Project images <span>Optional · no image count limit · 5 MB per image</span></label>
        <input id="project-images" className="project-file-input" type="file" accept="image/*" multiple onChange={(e) => { addImages([...e.target.files]); e.target.value = ''; }} />
        {images.length > 0 && <>
          <p className="project-file-summary">{images.length} image{images.length === 1 ? '' : 's'} selected</p>
          <ul className="project-file-list">{images.map((file) => <li key={`${file.name}-${file.lastModified}-${file.size}`}>{file.name} <span>{(file.size / (1024 * 1024)).toFixed(1)} MB</span><button type="button" className="link-btn danger" onClick={() => setImages((current) => current.filter((item) => item !== file))}>Remove</button></li>)}</ul>
        </>}
      </div>
      <div className="project-upload-group">
        <label className="project-upload-label" htmlFor="screen-recordings">Screen recordings <span>Optional · up to 2 videos · 100 MB each</span></label>
        <input id="screen-recordings" className="project-file-input" type="file" accept="video/*" multiple onChange={(e) => { setScreenRecordings([...e.target.files].slice(0, 2)); setErr(e.target.files.length > 2 ? 'Choose up to 2 screen recordings.' : ''); }} />
        {screenRecordings.length > 0 && <ul className="project-file-list">{screenRecordings.map((file) => <li key={`${file.name}-${file.lastModified}`}>{file.name} <span>{(file.size / (1024 * 1024)).toFixed(1)} MB</span></li>)}</ul>}
      </div>
      <button className="btn" disabled={busy}>{busy ? 'Posting...' : 'Post project'}</button>
    </form>
  );
}
