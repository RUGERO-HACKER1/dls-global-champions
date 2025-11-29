// frontend/src/pages/MatchSchedule.tsx (FINAL VERSION WITH CHAT INTEGRATION)

import React, { useState, useEffect } from 'react';
import type { IPlayerRegion } from '../interfaces/PlayerInterfaces'; 
import MatchChat from '../components/MatchChat.js'; // <-- INTEGRATED CHAT COMPONENT

// Define the shape of the match data we expect from the backend
interface IMatchData {
    id: number;
    playerA_ID: number;
    playerB_ID: number;
    playerA_Username: string;
    playerB_Username: string;
    scheduledTime: string;
    status: 'SCHEDULED' | 'IN_PLAY' | 'PENDING_RESULT' | 'COMPLETED';
    scoreA: number | null;
    scoreB: number | null;
}

const MatchSchedule: React.FC = () => {
    const [matches, setMatches] = useState<IMatchData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedRegion, setSelectedRegion] = useState<IPlayerRegion>('AFRICA');
    const [tournamentName, setTournamentName] = useState('');
    const regions: IPlayerRegion[] = ['AFRICA', 'EUROPE', 'ASIA', 'AMERICAS'];

    // State for the submission form
    const [submitForm, setSubmitForm] = useState({ matchId: 0, scoreA: 0, scoreB: 0 });
    const [submitStatus, setSubmitStatus] = useState<{ message: string, type: 'success' | 'error' | '' }>({ message: '', type: '' });
    
    // --- NEW CHAT STATE ---
    const [chatMatchId, setChatMatchId] = useState(0); 
    // ----------------------

    // Helper to get authenticated player details
    const authenticatedPlayerInfo = JSON.parse(localStorage.getItem('dls_user_info') || '{}');
    const authenticatedPlayerId = authenticatedPlayerInfo.id;
    const authenticatedUsername = authenticatedPlayerInfo.dlsUsername;


    const fetchMatches = async (region: IPlayerRegion) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`http://localhost:5000/api/tournament/schedule?region=${region}`);
            const data = await response.json();

            if (response.ok) {
                setMatches(data.matches || []);
                setTournamentName(data.tournamentName || `Schedule for ${region}`);
            } else {
                setError(data.message || "Failed to load schedule.");
            }
        } catch (error) { 
            console.error("Fetch Matches Error:", error);
            setError("Could not connect to the API server.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMatches(selectedRegion);
    }, [selectedRegion]);


    const handleScoreSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitStatus({ message: 'Submitting...', type: '' });
        
        const token = localStorage.getItem('dls_user_token');
        if (!token) {
            setSubmitStatus({ message: 'Login required to submit results.', type: 'error' });
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/api/tournament/submit-result', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(submitForm),
            });

            const data = await response.json();

            if (response.ok) {
                setSubmitStatus({ message: data.message || 'Result submitted successfully!', type: 'success' });
                fetchMatches(selectedRegion); // Refresh list
            } else {
                setSubmitStatus({ message: data.message || 'Submission failed.', type: 'error' });
            }

        } catch (error) { 
            console.error("Submit Score Error:", error);
            setSubmitStatus({ message: 'Network error during submission.', type: 'error' });
        }
    };
    
    // Uses CSS classes from index.css
    const getMatchStatusClass = (status: string) => {
        switch (status) {
            case 'SCHEDULED': return 'status-scheduled';
            case 'COMPLETED': return 'status-completed';
            case 'PENDING_RESULT': return 'status-pending';
            default: return '';
        }
    };

    if (loading) return <div id="register-container"><p className="status-scheduled">Loading match schedule...</p></div>;
    if (error) return <div id="register-container"><div className="message-error" style={{maxWidth: '600px'}}>{error}</div></div>;

    return (
        <div id="register-container" style={{alignItems: 'flex-start'}}>
            <div id="registration-card" style={{maxWidth: '1000px'}}>
                <h1 style={{marginBottom: '1rem'}}>{tournamentName}</h1>
                
                {/* Region Selector */}
                <div style={{marginBottom: '20px', display: 'flex', gap: '20px', alignItems: 'center'}}>
                    <label className="input-label">Viewing Region:</label>
                    <select
                        value={selectedRegion}
                        onChange={(e) => setSelectedRegion(e.target.value as IPlayerRegion)}
                        className="select-field" style={{width: '150px', padding: '8px'}}
                    >
                        {regions.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                </div>

                {/* Match List Table */}
                <table style={{width: '100%', borderCollapse: 'collapse', color: '#c9d1d9'}}>
                    <thead>
                        <tr style={{borderBottom: '2px solid #30363d'}}>
                            <th style={{padding: '10px', textAlign: 'left'}}>Match ID</th>
                            <th style={{padding: '10px', textAlign: 'left'}}>Competitors</th>
                            <th style={{padding: '10px'}}>Time</th>
                            <th style={{padding: '10px'}}>Score</th>
                            <th style={{padding: '10px'}}>Status</th>
                            <th style={{padding: '10px'}}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {matches.length === 0 ? (
                            <tr><td colSpan={6} style={{textAlign: 'center', padding: '20px'}}>No matches scheduled. (Requires bracket generation)</td></tr>
                        ) : (
                            matches.map(match => (
                                <tr key={match.id} style={{borderBottom: '1px solid #30363d'}}>
                                    <td style={{padding: '10px'}}>{match.id}</td>
<td style={{padding: '10px', fontWeight: 'bold'}}>
    <span style={{color: authenticatedPlayerId === match.playerA_ID ? '#ffc107' : '#c9d1d9'}}>{match.playerA_Username}</span> 
    {/* FIX: Add spaces around "vs" */}
    <span style={{padding: '0 5px'}}> vs </span> 
    <span style={{color: authenticatedPlayerId === match.playerB_ID ? '#ffc107' : '#c9d1d9'}}>{match.playerB_Username}</span>
</td>
                                    <td style={{padding: '10px', fontSize: '0.9rem'}}>{new Date(match.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                                    <td style={{padding: '10px'}}>{match.scoreA !== null ? `${match.scoreA} - ${match.scoreB}` : '-'}</td>
                                    <td style={{padding: '10px'}}><span className={getMatchStatusClass(match.status)}>{match.status}</span></td>
                                    <td style={{padding: '10px'}}>
                                        {authenticatedPlayerId && (authenticatedPlayerId === match.playerA_ID || authenticatedPlayerId === match.playerB_ID) && match.status === 'SCHEDULED' ? (
                                            <div style={{display: 'flex', gap: '8px'}}>
                                                <button 
                                                    className="submit-button"
                                                    onClick={() => setSubmitForm({ matchId: match.id, scoreA: 0, scoreB: 0 })}
                                                    style={{padding: '5px 10px', fontSize: '0.9rem'}}
                                                >Report</button>
                                                
                                                <button 
                                                    className="submit-button"
                                                    onClick={() => setChatMatchId(match.id)} // Opens the chat component
                                                    style={{padding: '5px 10px', fontSize: '0.9rem', backgroundColor: '#007bff'}} 
                                                >Chat</button>
                                            </div>
                                        ) : (
                                            <span style={{fontSize: '0.8rem', color: '#aeb8c3'}}>—</span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>

                {/* Score Submission Form */}
                {submitForm.matchId > 0 && (
                    <div style={{marginTop: '30px', borderTop: '1px solid #30363d', paddingTop: '20px'}}>
                        <h2 style={{fontSize: '1.5rem', color: '#ffc107', marginBottom: '15px'}}>Submit Result for Match {submitForm.matchId}</h2>
                        {submitStatus.message && <div className={submitStatus.type === 'success' ? 'message-success' : 'message-error'} style={{marginBottom: '10px'}}>{submitStatus.message}</div>}

                        <form onSubmit={handleScoreSubmit} className="form-content" style={{gap: '10px'}}>
                            <div style={{display: 'flex', gap: '20px'}}>
                                <div>
                                    <label className="input-label">Your Score (A):</label>
                                    <input type="number" value={submitForm.scoreA} onChange={(e) => setSubmitForm({...submitForm, scoreA: parseInt(e.target.value) || 0})} className="input-field" required />
                                </div>
                                <div>
                                    <label className="input-label">Opponent Score (B):</label>
                                    <input type="number" value={submitForm.scoreB} onChange={(e) => setSubmitForm({...submitForm, scoreB: parseInt(e.target.value) || 0})} className="input-field" required />
                                </div>
                            </div>
                            <button type="submit" className="submit-button" style={{width: '200px', alignSelf: 'center'}}>Submit Score</button>
                        </form>
                    </div>
                )}
                
                {/* --- CHAT DISPLAY SECTION (NEW INTEGRATION) --- */}
                {chatMatchId > 0 && authenticatedPlayerId && authenticatedUsername && (
                    <div style={{marginTop: '30px', borderTop: '1px solid #30363d', paddingTop: '20px'}}>
                        <h2 style={{fontSize: '1.5rem', color: '#ffc107', marginBottom: '15px'}}>
                            Match {chatMatchId} Coordination Chat
                            <button 
                                onClick={() => setChatMatchId(0)} 
                                style={{float: 'right', background: 'none', border: 'none', color: 'red', cursor: 'pointer', fontSize: '1.5rem'}}
                            >&times;</button>
                        </h2>
                        
                        <MatchChat 
                            matchId={chatMatchId}
                            currentUserId={authenticatedPlayerId}
                            currentUsername={authenticatedUsername}
                        />
                    </div>
                )}
                {/* ----------------------------------------------- */}
            </div>
        </div>
    );
};

export default MatchSchedule;