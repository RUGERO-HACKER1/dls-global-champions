// frontend/src/pages/UserDashboard.tsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import MatchChat from '../components/MatchChat';
import { Link } from 'react-router-dom';

const regions = ['AFRICA', 'EUROPE', 'ASIA', 'AMERICAS'] as const;
type Region = typeof regions[number];

interface IMatchData {
  id: number;
  playerA_ID: number;
  playerB_ID: number;
  playerA_Username: string;
  playerB_Username: string;
  scheduledTime: string;
  status: string;
  scoreA: number | null;
  scoreB: number | null;
}

const UserDashboard: React.FC = () => {
  const { user, token } = useAuth();
  const [teamName, setTeamName] = useState(user?.teamName || '');
  const [teamFormation, setTeamFormation] = useState(user?.teamFormation || '');
  const [teamStatus, setTeamStatus] = useState<string>('');
  const [region, setRegion] = useState<Region>(user?.region || 'AFRICA');
  const [matches, setMatches] = useState<IMatchData[]>([]);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [chatMatchId, setChatMatchId] = useState<number | null>(null);

  // Fetch user's matches
  useEffect(() => {
    const fetchMatches = async () => {
      setLoadingMatches(true);
      try {
        const res = await fetch(`http://localhost:5000/api/tournament/schedule?region=${region}`);
        const data = await res.json();
        if (res.ok) {
          // Only show matches where user is a participant
          setMatches((data.matches || []).filter((m: IMatchData) => m.playerA_ID === user?.id || m.playerB_ID === user?.id));
        }
      } catch {
        setMatches([]);
      } finally {
        setLoadingMatches(false);
      }
    };
    if (user?.id) fetchMatches();
  }, [region, user?.id]);

  // Team update handler
  const handleTeamSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeamStatus('Saving...');
    try {
      const res = await fetch('http://localhost:5000/api/players/update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ teamName, teamFormation, teamLogoUrl: '' }),
      });
      const data = await res.json();
      if (res.ok) {
        setTeamStatus('Team updated!');
      } else {
        setTeamStatus(data.message || 'Error updating team.');
      }
    } catch {
      setTeamStatus('Network error.');
    }
  };

  return (
    <div id="register-container" style={{alignItems: 'flex-start'}}>
      <div id="registration-card" style={{maxWidth: '1000px'}}>
        <h1 style={{marginBottom: '1rem'}}>Welcome, {user?.username || user?.dlsUsername}!</h1>
        <p style={{marginBottom: '20px'}}>Your personal dashboard: manage your team, chat, and see your matches.</p>

        {/* Team Settings */}
        <section style={{marginBottom: '32px'}}>
          <h2 style={{fontSize: '1.25rem', color: '#ffc107'}}>Team Settings</h2>
          <form onSubmit={handleTeamSave} style={{display: 'flex', gap: '20px', alignItems: 'center'}}>
            <div>
              <label className="input-label">Team Name</label>
              <input type="text" value={teamName} onChange={e => setTeamName(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="input-label">Formation</label>
              <input type="text" value={teamFormation} onChange={e => setTeamFormation(e.target.value)} className="input-field" />
            </div>
            <button type="submit" className="submit-button">Save</button>
          </form>
          {teamStatus && <div style={{marginTop: '8px', color: teamStatus === 'Team updated!' ? 'green' : 'red'}}>{teamStatus}</div>}
        </section>

        {/* League/Tournament Schedule */}
        <section style={{marginBottom: '32px'}}>
          <h2 style={{fontSize: '1.25rem', color: '#ffc107'}}>Your Matches</h2>
          <label className="input-label">Region:</label>
          <select value={region} onChange={e => setRegion(e.target.value as Region)} className="select-field" style={{marginBottom: '16px'}}>
            {regions.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          {loadingMatches ? <p>Loading matches...</p> : matches.length === 0 ? <p>No matches scheduled.</p> : (
            <table style={{width: '100%', borderCollapse: 'collapse', color: '#c9d1d9'}}>
              <thead>
                <tr style={{borderBottom: '2px solid #30363d'}}>
                  <th>Match ID</th>
                  <th>Opponent</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Chat</th>
                </tr>
              </thead>
              <tbody>
                {matches.map(match => {
                  const opponent = match.playerA_ID === user?.id ? match.playerB_Username : match.playerA_Username;
                  return (
                    <tr key={match.id} style={{borderBottom: '1px solid #30363d'}}>
                      <td>{match.id}</td>
                      <td>{opponent}</td>
                      <td>{new Date(match.scheduledTime).toLocaleString()}</td>
                      <td>{match.status}</td>
                      <td>
                        <button className="submit-button" onClick={() => setChatMatchId(match.id)} style={{padding: '5px 10px', fontSize: '0.9rem'}}>Chat</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>

        {/* Real-Time Chat */}
        {chatMatchId && user?.id && (
          <section style={{marginBottom: '32px'}}>
            <h2 style={{fontSize: '1.25rem', color: '#ffc107'}}>Match {chatMatchId} Chat</h2>
            <MatchChat matchId={chatMatchId} currentUserId={user.id} currentUsername={user.username || user.dlsUsername} />
            <button onClick={() => setChatMatchId(null)} style={{marginTop: '10px', background: 'none', border: 'none', color: 'red', cursor: 'pointer', fontSize: '1.2rem'}}>Close Chat</button>
          </section>
        )}

        {/* Quick Links */}
        <section>
          <h2 style={{fontSize: '1.1rem', color: '#ffc107'}}>Quick Links</h2>
          <Link to="/roster" className="nav-link" style={{marginRight: '20px'}}>Global Roster</Link>
          <Link to="/schedule" className="nav-link">Full Schedule</Link>
        </section>
      </div>
    </div>
  );
};

export default UserDashboard;
