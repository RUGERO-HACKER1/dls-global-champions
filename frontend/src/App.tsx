// frontend/src/App.tsx (FINAL CORRECTED STRUCTURE)

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
// Components and Pages
import Layout from './components/Layout';
import Register from './pages/Register';
import Login from './pages/Login';
import Profile from './pages/Profile';
import AdminPanel from './pages/AdminPanel';
import GlobalRoster from './pages/GlobalRoster';
import MatchSchedule from './pages/MatchSchedule';
import UserDashboard from './pages/UserDashboard';
import ProtectedRoute from './components/ProtectedRoute';

const App: React.FC = () => {
    // The Layout Component must wrap the Router and Routes.
    // NOTE: The Layout component itself should not be inside <main> or any other wrapper
    // that the Layout is supposed to provide.

    return (
        <Router>
            {/* CRITICAL FIX: The structure must be <Router><Layout><Routes>
            1. The old wrapper <div> is removed.
            2. The explicit <nav> is removed (Layout provides it).
            */}
            <Layout> 
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                    <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
                    <Route path="/schedule" element={<MatchSchedule />} />
                    <Route path="/admin" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
                    <Route path="/roster" element={<GlobalRoster />} />
                </Routes>
            </Layout>
        </Router>
    );
};

// Placeholder Home Component (Only content, no nav/wrappers)
const Home: React.FC = () => (
    <div id="home-content">
        <h2 style={{fontSize: '3rem', fontWeight: '900', color: 'white', marginBottom: '0.5rem', lineHeight: '1.2'}}>
            <span style={{color: '#ffc107'}}>KIGALI</span> TO GLORY
        </h2>
        <p style={{fontSize: '1.5rem', color: '#aeb8c3', marginBottom: '2rem'}}>The official Dream League Soccer 2025 Global Tour Qualifier.</p>
        <p style={{fontSize: '1.25rem', color: '#aeb8c3', maxWidth: '48rem', margin: '0 auto 2.5rem auto'}}>
            Join thousands of players worldwide. Pay the small 500 RWF entry fee and compete for the **Ultimate Champion Title** and major cash prizes!
        </p>
        <Link to="/register" className="home-button">
            Register Now!
        </Link>
        <div style={{marginTop: '3rem'}}>
            {/* ⚽ */}
        </div>
    </div>
);

// MatchSchedule must be imported at the top, but we keep the placeholder here for structural integrity.

export default App;