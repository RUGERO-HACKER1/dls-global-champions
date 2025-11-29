// frontend/src/pages/AdminPanel.tsx (FINAL FIX)

import React, { useState, useEffect } from 'react';
import type { IPlayerRegion } from '../interfaces/PlayerInterfaces'; 

// FIX: Remove the explicit ': any' typing from the component definition's local interface
type RequestBody = {
    [key: string]: string | number | boolean | RequestBody;
};

const AdminPanel: React.FC = () => {
    const [token, setToken] = useState<string | null>(null);
    const [status, setStatus] = useState('');
    const [regionToGenerate, setRegionToGenerate] = useState<IPlayerRegion>('AFRICA');
    const [matchToFinalize, setMatchToFinalize] = useState('');
    const regions: IPlayerRegion[] = ['AFRICA', 'EUROPE', 'ASIA', 'AMERICAS'];

    useEffect(() => {
        setToken(localStorage.getItem('dls_user_token'));
    }, []);

    // Function signature remains clean, using the RequestBody type
    const sendAdminRequest = async (endpoint: string, body: RequestBody) => { 
        if (!token) {
            setStatus('Error: Admin token missing. Please log in.');
            return;
        }

        setStatus('Processing...');
        try {
            const response = await fetch(`http://localhost:5000/api/tournament/${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(body),
            });
            const data = await response.json();

            if (response.ok) {
                setStatus(`Success: ${data.message}`);
            } else {
                setStatus(`Error: ${data.message || 'Action failed.'}`);
            }
        } catch (error) {
            console.error(`Admin Request to ${endpoint} failed:`, error);
            setStatus('Network error. Check backend server connection.');
        }
    };

    const handleGenerateBracket = () => {
        sendAdminRequest('generate', { 
            region: regionToGenerate, 
            tournamentName: `${regionToGenerate} Qualifier - ${new Date().toLocaleDateString()}` 
        });
    };

    const handleFinalizeMatch = () => {
        const matchId = parseInt(matchToFinalize);
        if (isNaN(matchId) || matchId <= 0) {
            setStatus('Error: Match ID must be a positive number.');
            return;
        }
        sendAdminRequest('finalize-result', { matchId });
    };

    if (!token) {
        return <div id="register-container"><div className="message-error" style={{maxWidth: '500px'}}>Admin login required.</div></div>;
    }

    return (
        <div id="register-container" style={{alignItems: 'flex-start'}}>
            <div id="registration-card" style={{maxWidth: '800px'}}>
                <h1 style={{color: '#dc3545'}}>ADMIN DASHBOARD</h1>
                <p style={{color: '#ffc107'}}>Securely manage tournament generation and match finalization.</p>

                {status && <div className={status.startsWith('Success') ? 'message-success' : 'message-error'}>{status}</div>}

                <div style={{display: 'flex', gap: '30px', marginTop: '20px'}}>
                    
                    {/* === Bracket Generation === */}
                    <div style={{flex: 1, border: '1px solid #30363d', padding: '20px', borderRadius: '8px'}}>
                        <h2 style={{color: 'white', fontSize: '1.25rem', marginBottom: '15px'}}>1. Generate Initial Bracket</h2>
                        <div className="form-content" style={{gap: '10px'}}>
                            <label className="input-label">Select Region:</label>
                            <select
                                value={regionToGenerate}
                                onChange={(e) => setRegionToGenerate(e.target.value as IPlayerRegion)}
                                className="select-field"
                            >
                                {regions.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                            <button className="submit-button" onClick={handleGenerateBracket} style={{backgroundColor: '#28a745', marginTop: '10px'}}>
                                START TOURNAMENT
                            </button>
                            <p style={{fontSize: '0.8rem', color: '#aeb8c3'}}>Note: Requires players registered in the selected region.</p>
                        </div>
                    </div>

                    {/* === Result Finalization === */}
                    <div style={{flex: 1, border: '1px solid #30363d', padding: '20px', borderRadius: '8px'}}>
                        <h2 style={{color: 'white', fontSize: '1.25rem', marginBottom: '15px'}}>2. Finalize Match Result</h2>
                        <div className="form-content" style={{gap: '10px'}}>
                            <label className="input-label">Match ID to Finalize (Pending):</label>
                            <input
                                type="number"
                                value={matchToFinalize}
                                onChange={(e) => setMatchToFinalize(e.target.value)}
                                className="input-field"
                                placeholder="E.g., 5"
                            />
                            <button className="submit-button" onClick={handleFinalizeMatch} style={{backgroundColor: '#ffc107', color: '#161b22', marginTop: '10px'}}>
                                APPROVE & ADVANCE
                            </button>
                            <p style={{fontSize: '0.8rem', color: '#aeb8c3'}}>This officially verifies score and advances winner in bracket.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminPanel;