// CV-style public profile at /u/:username
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';
import Avatar from '../components/Avatar';
import ProjectCard from '../components/ProjectCard';

export default function Profile() {
  const { username } = useParams();
  const { user: me, refreshUser } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null);
    setError('');
    api.get(`/users/${username}`).then((r) => setData(r.data)).catch(() => setError('User not found'));
  }, [username]);

  if (error) return <p className="center">{error}</p>;
  if (!data) return <p className="center">Loading...</p>;

  const { user, projects } = data;
  const isMe = me?._id === user._id;
  const isFollowing = me && user.followers.includes(me._id);
  const inShortlist = me?.shortlist?.includes(user._id);
  const patchUser = (patch) => setData((d) => ({ ...d, user: { ...d.user, ...patch } }));

  const follow = async () => {
    const r = await api.post(`/users/${user._id}/follow`);
    patchUser({ followers: r.data.followers });
  };
  const endorse = async (skillId) => {
    const r = await api.post(`/users/${user.username}/endorse/${skillId}`);
    patchUser({ skills: r.data.skills });
  };
  const toggleShortlist = async () => {
    await api.post(`/users/shortlist/${user._id}`);
    await refreshUser();
  };
  const updateProject = (p) => setData((d) => ({ ...d, projects: d.projects.map((x) => (x._id === p._id ? p : x)) }));
  const removeProject = (id) => setData((d) => ({ ...d, projects: d.projects.filter((x) => x._id !== id) }));

  return (
    <div className="profile">
      {/* Header */}
      <section className="card profile-head">
        <Avatar user={user} size={110} />
        <div className="grow">
          <h1>{user.name}</h1>
          {user.headline && <p className="headline">{user.headline}</p>}
          <p className="muted">{user.location} {user.role === 'recruiter' && '(Recruiter)'}</p>
          <p className="muted">{user.followers.length} followers - {user.following.length} following</p>
          <div className="links">
            {user.links?.github && <a href={user.links.github} target="_blank" rel="noreferrer">GitHub</a>}
            {user.links?.linkedin && <a href={user.links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
            {user.links?.website && <a href={user.links.website} target="_blank" rel="noreferrer">Website</a>}
          </div>
        </div>
        <div className="head-actions no-print">
          {isMe && <Link to="/edit-profile" className="btn">Edit profile</Link>}
          {me && !isMe && <button className="btn" onClick={follow}>{isFollowing ? 'Unfollow' : 'Follow'}</button>}
          {me?.role === 'recruiter' && !isMe && user.role === 'developer' && (
            <button className="btn secondary" onClick={toggleShortlist}>{inShortlist ? 'Remove from shortlist' : 'Shortlist'}</button>
          )}
          <button className="btn secondary" onClick={() => window.print()}>Download CV (PDF)</button>
        </div>
      </section>

      {user.bio && <section className="card"><h3>About</h3><p>{user.bio}</p></section>}

      {user.skills.length > 0 && (
        <section className="card">
          <h3>Skills</h3>
          <div className="skills">
            {user.skills.map((s) => {
              const endorsed = me && s.endorsedBy.includes(me._id);
              return (
                <div key={s._id} className="skill">
                  <span>{s.name}</span>
                  <span className="muted">{s.endorsedBy.length} endorsements</span>
                  {me && !isMe && (
                    <button className="link-btn no-print" onClick={() => endorse(s._id)}>{endorsed ? 'Endorsed' : 'Endorse'}</button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {user.experience.length > 0 && (
        <section className="card">
          <h3>Experience</h3>
          {user.experience.map((x) => (
            <div key={x._id} className="entry"><b>{x.role}</b> at {x.company}<div className="muted">{x.years}</div><p>{x.description}</p></div>
          ))}
        </section>
      )}

      {user.education.length > 0 && (
        <section className="card">
          <h3>Education</h3>
          {user.education.map((x) => (
            <div key={x._id} className="entry"><b>{x.degree}</b><div>{x.school}</div><div className="muted">{x.years}</div></div>
          ))}
        </section>
      )}

      {user.githubUsername && (
        <section className="card">
          <h3>GitHub activity</h3>
          <div className="scroll-x">
            <img className="gh-graph" src={`https://ghchart.rshah.org/${user.githubUsername}`} alt={`${user.githubUsername} GitHub contributions`} />
          </div>
        </section>
      )}

      {user.role === 'developer' && (
        <section className="no-print">
          <h3 className="section-title">Projects ({projects.length})</h3>
          {projects.length === 0 && <p className="muted">No projects shared yet.</p>}
          {projects.map((p) => <ProjectCard key={p._id} project={p} onUpdate={updateProject} onDelete={removeProject} />)}
        </section>
      )}
    </div>
  );
}
