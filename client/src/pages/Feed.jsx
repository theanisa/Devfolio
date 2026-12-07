import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';
import ProjectCard from '../components/ProjectCard';

export default function Feed() {
  const { user } = useAuth();
  const [tab, setTab] = useState('all');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api.get(tab === 'following' ? '/projects/following' : '/projects')
      .then((r) => setProjects(r.data))
      .catch((e) => setError(e.response?.data?.message || 'Could not load projects.'))
      .finally(() => setLoading(false));
  }, [tab]);

  const update = (p) => setProjects((list) => list.map((x) => (x._id === p._id ? p : x)));
  const remove = (id) => setProjects((list) => list.filter((x) => x._id !== id));

  return (
    <div className="feed">
      {user && (
        <div className="tabs">
          <button className={tab === 'all' ? 'active' : ''} onClick={() => setTab('all')}>All projects</button>
          <button className={tab === 'following' ? 'active' : ''} onClick={() => setTab('following')}>Following</button>
        </div>
      )}
      {error ? <p className="center error">{error}</p>
        : loading ? <p className="center">Loading...</p>
        : projects.length === 0 ? <p className="center">No projects yet. {tab === 'following' && 'Follow some developers to see their work here.'}</p>
        : projects.map((p) => <ProjectCard key={p._id} project={p} onUpdate={update} onDelete={remove} />)}
    </div>
  );
}
