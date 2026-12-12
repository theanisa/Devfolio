import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import Navbar from './components/Navbar';
import Feed from './pages/Feed';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';
import NewProject from './pages/NewProject';
import Developers from './pages/Developers';
import Landing from './pages/Landing';

// Pages that need login
function Private({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
}

export default function App() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isLanding = location.pathname === '/' && !user;

  return (
    <>
      <Navbar />
      <main className="container">
        {!isLanding && (
          <button type="button" className="btn secondary back-button" onClick={() => navigate(-1)}>
            <span aria-hidden="true">←</span> Back
          </button>
        )}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/developers" element={<Developers />} />
          <Route path="/shortlist" element={<Private><Developers shortlistOnly /></Private>} />
          <Route path="/u/:username" element={<Profile />} />
          <Route path="/edit-profile" element={<Private><EditProfile /></Private>} />
          <Route path="/new-project" element={<Private><NewProject /></Private>} />
          <Route path="*" element={<p className="center">Page not found</p>} />
        </Routes>
      </main>
    </>
  );
}

function Home() {
  const { user } = useAuth();
  return user ? <Feed /> : <Landing />;
}
