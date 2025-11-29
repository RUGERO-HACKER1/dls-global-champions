import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header id="navbar-main" style={{background: '#0b1220', padding: '12px 0', borderBottom: '1px solid #1f2833'}}>
      <div className="container" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <Link to="/" style={{textDecoration: 'none'}}>
          <h1 style={{fontSize: '1.25rem', fontWeight: 800, color: '#ffc107', margin: 0}}>DLS Global Champions</h1>
        </Link>

        <nav>
          <ul style={{display: 'flex', gap: '12px', listStyle: 'none', margin: 0, padding: 0, alignItems: 'center'}}>
            <li><Link to="/roster" className="nav-link">Roster</Link></li>
            <li><Link to="/schedule" className="nav-link">Schedule</Link></li>

            {!isAuthenticated && (
              <>
                <li><Link to="/login" className="nav-link">Login</Link></li>
                <li><Link to="/register" className="nav-link nav-register" style={{background: '#ffc107', color: '#0b1220', padding: '6px 10px', borderRadius: 6}}>Register</Link></li>
              </>
            )}

            {isAuthenticated && (
              <>
                <li style={{color: '#c9d1d9', fontWeight: 600}}>Hello, {user?.dlsUsername || user?.username}</li>
                <li><Link to="/dashboard" className="nav-link">Dashboard</Link></li>
                <li><Link to="/profile" className="nav-link">Profile</Link></li>
                <li><button onClick={handleLogout} style={{background: 'transparent', border: '1px solid #374151', color: '#c9d1d9', padding: '6px 10px', borderRadius: 6, cursor: 'pointer'}}>Logout</button></li>
              </>
            )}

          </ul>
        </nav>
      </div>
    </header>
  );
};

export default NavBar;
