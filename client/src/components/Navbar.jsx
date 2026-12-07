import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <nav className="navbar no-print">
      <Link to="/" className="logo">DevFolio</Link>
      <div className="nav-links">
        <Link to="/developers">Developers</Link>
        {user ? (
          <>
            {user.role === 'developer' && <Link to="/new-project">+ New project</Link>}
            {user.role === 'recruiter' && <Link to="/shortlist">Shortlist</Link>}
            <Link to={`/u/${user.username}`}>My profile</Link>
            <button className="link-btn" onClick={() => { logout(); nav('/login'); }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
