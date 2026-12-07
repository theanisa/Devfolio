// Developer directory with filters. With the shortlistOnly prop it shows a recruiter's saved developers.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';
import Avatar from '../components/Avatar';

export default function Developers({ shortlistOnly = false }) {
  const { user: me, refreshUser } = useAuth();
  const [q, setQ] = useState('');
  const [skill, setSkill] = useState('');
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      setError('');
      const req = shortlistOnly ? api.get('/users/shortlist') : api.get('/users/search', { params: { q, skill } });
      req.then((r) => setList(r.data))
        .catch((e) => setError(e.response?.data?.message || 'Could not load developers.'))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [q, skill, shortlistOnly]);

  const toggle = async (id) => {
    await api.post(`/users/shortlist/${id}`);
    await refreshUser();
    if (shortlistOnly) setList((l) => l.filter((u) => u._id !== id));
  };

  return (
    <div className="feed">
      <h2>{shortlistOnly ? 'My shortlist' : 'Find developers'}</h2>
      {!shortlistOnly && (
        <div className="card filters">
          <input placeholder="Search by name or headline" value={q} onChange={(e) => setQ(e.target.value)} />
          <input placeholder="Filter by skill (e.g. React)" value={skill} onChange={(e) => setSkill(e.target.value)} />
        </div>
      )}
      {error ? <p className="center error">{error}</p>
        : loading ? <p className="center">Loading...</p>
        : list.length === 0 ? <p className="center">{shortlistOnly ? 'No one shortlisted yet.' : 'No developers match your search.'}</p>
        : list.map((u) => (
          <div key={u._id} className="card dev-row">
            <Avatar user={u} size={56} />
            <div className="grow">
              <Link to={`/u/${u.username}`} className="author">{u.name}</Link>
              <div className="muted">{u.headline}</div>
              <div className="tags">{u.skills.map((s) => <span key={s._id} className="tag">{s.name}</span>)}</div>
            </div>
            {me?.role === 'recruiter' && (
              <button className="btn small" onClick={() => toggle(u._id)}>
                {me.shortlist?.includes(u._id) ? 'Remove' : 'Shortlist'}
              </button>
            )}
          </div>
        ))}
    </div>
  );
}
