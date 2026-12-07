import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';

// Add / remove rows for education and experience
function ListEditor({ title, items, setItems, fields, blank }) {
  const change = (i, k, v) => setItems(items.map((it, idx) => (idx === i ? { ...it, [k]: v } : it)));
  return (
    <div className="list-editor">
      <h4>{title}</h4>
      {items.map((it, i) => (
        <div key={i} className="row">
          {fields.map(([k, placeholder]) => (
            <input key={k} placeholder={placeholder} value={it[k] || ''} onChange={(e) => change(i, k, e.target.value)} />
          ))}
          <button type="button" className="link-btn danger" onClick={() => setItems(items.filter((_, idx) => idx !== i))}>Remove</button>
        </div>
      ))}
      <button type="button" className="link-btn" onClick={() => setItems([...items, blank])}>+ Add</button>
    </div>
  );
}

export default function EditProfile() {
  const { user, setUser } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({
    name: user.name || '', headline: user.headline || '', bio: user.bio || '',
    location: user.location || '', githubUsername: user.githubUsername || '',
  });
  const [links, setLinks] = useState({
    github: user.links?.github || '', linkedin: user.links?.linkedin || '', website: user.links?.website || '',
  });
  const [skills, setSkills] = useState((user.skills || []).map((s) => s.name).join(', '));
  const [education, setEducation] = useState(user.education || []);
  const [experience, setExperience] = useState(user.experience || []);
  const [photo, setPhoto] = useState(null);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v));
    fd.append('links', JSON.stringify(links));
    fd.append('skills', JSON.stringify(skills.split(',').map((s) => s.trim()).filter(Boolean)));
    fd.append('education', JSON.stringify(education));
    fd.append('experience', JSON.stringify(experience));
    if (photo) fd.append('photo', photo);
    try {
      const { data } = await api.put('/users/me', fd);
      setUser(data);
      nav(`/u/${data.username}`);
    } catch (ex) {
      setErr(ex.response?.data?.message || 'Could not save profile');
    }
  };

  return (
    <form className="card auth-form wide" onSubmit={submit}>
      <h2>Edit profile</h2>
      {err && <p className="error">{err}</p>}
      <label className="muted">Profile photo <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files[0])} /></label>
      <input placeholder="Full name" value={f.name} onChange={set('name')} required />
      <input placeholder="Headline (e.g. Full-Stack Developer)" value={f.headline} onChange={set('headline')} />
      <input placeholder="Location" value={f.location} onChange={set('location')} />
      <textarea rows="4" placeholder="About you" value={f.bio} onChange={set('bio')} />
      <input placeholder="Skills, separated by commas (React, Node.js, MongoDB)" value={skills} onChange={(e) => setSkills(e.target.value)} />
      <input placeholder="GitHub username (shows your contribution graph)" value={f.githubUsername} onChange={set('githubUsername')} />
      <input placeholder="GitHub profile link" value={links.github} onChange={(e) => setLinks({ ...links, github: e.target.value })} />
      <input placeholder="LinkedIn link" value={links.linkedin} onChange={(e) => setLinks({ ...links, linkedin: e.target.value })} />
      <input placeholder="Website link" value={links.website} onChange={(e) => setLinks({ ...links, website: e.target.value })} />
      <ListEditor title="Experience" items={experience} setItems={setExperience} blank={{ company: '', role: '', years: '', description: '' }}
        fields={[['company', 'Company'], ['role', 'Role'], ['years', 'Years'], ['description', 'What you did']]} />
      <ListEditor title="Education" items={education} setItems={setEducation} blank={{ school: '', degree: '', years: '' }}
        fields={[['school', 'School'], ['degree', 'Degree'], ['years', 'Years']]} />
      <button className="btn">Save changes</button>
    </form>
  );
}
