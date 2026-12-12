// One post in the feed (also used on profile pages)
import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';
import Avatar from './Avatar';

export default function ProjectCard({ project: p, onUpdate, onDelete }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const liked = user && p.likes.includes(user._id);

  const like = async () => {
    if (!user) return alert('Please login first');
    const { data } = await api.post(`/projects/${p._id}/like`);
    onUpdate(data);
  };

  const comment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const { data } = await api.post(`/projects/${p._id}/comments`, { text });
    setText('');
    onUpdate(data);
  };

  const remove = async () => {
    if (!confirm('Delete this project?')) return;
    await api.delete(`/projects/${p._id}`);
    onDelete(p._id);
  };

  return (
    <article className="card post">
      <header className="post-head">
        <Avatar user={p.author} />
        <div className="grow">
          <Link to={`/u/${p.author.username}`} className="author">{p.author.name}</Link>
          <div className="muted">{p.author.headline} - {new Date(p.createdAt).toLocaleDateString()}</div>
        </div>
        {user?._id === p.author._id && <button className="link-btn danger" onClick={remove}>Delete</button>}
      </header>

      <h3>{p.title}</h3>
      <p>{p.description}</p>
      <div className="tags">{p.techStack.map((t) => <span key={t} className="tag">{t}</span>)}</div>

      {p.images.length > 0 && (
        <div className="images">{p.images.map((src) => <img key={src} src={src} alt={p.title} />)}</div>
      )}
      {p.screenRecordings?.length > 0 && (
        <div className="screen-recordings" aria-label={`${p.title} screen recordings`}>
          {p.screenRecordings.map((src) => (
            <video key={src} controls preload="metadata" playsInline aria-label={`${p.title} screen recording`}>
              <source src={src} />
              Your browser does not support embedded video. <a href={src}>Open the recording</a>.
            </video>
          ))}
        </div>
      )}

      <div className="links">
        {p.liveLink && <a href={p.liveLink} target="_blank" rel="noreferrer">Live demo</a>}
        {p.githubLink && <a href={p.githubLink} target="_blank" rel="noreferrer">GitHub</a>}
      </div>

      <div className="actions">
        <button className={liked ? 'liked' : ''} onClick={like}>Like ({p.likes.length})</button>
        <span className="muted">{p.comments.length} comments</span>
      </div>

      <div className="comments">
        {p.comments.map((c) => (
          <div key={c._id} className="comment">
            <Avatar user={c.user} size={28} />
            <div className="bubble">
              <Link to={`/u/${c.user.username}`}><b>{c.user.name}</b></Link> {c.text}
            </div>
          </div>
        ))}
        {user && (
          <form onSubmit={comment} className="comment-form">
            <input placeholder="Write a comment..." value={text} onChange={(e) => setText(e.target.value)} />
            <button className="btn small">Post</button>
          </form>
        )}
      </div>
    </article>
  );
}
