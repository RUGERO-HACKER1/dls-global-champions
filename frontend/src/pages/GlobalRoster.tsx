// frontend/src/pages/GlobalRoster.tsx

import React, { useState, useEffect } from 'react';
import type { IPlayerRegion } from '../interfaces/PlayerInterfaces';

// Interface for the data returned by the /roster endpoint
interface IRosterEntry {
    id: number;
    dlsUsername: string;
    region: IPlayerRegion;
    teamName: string | null;
    teamFormation: string | null;
    isChampion: boolean;
}

const GlobalRoster: React.FC = () => {
    const [roster, setRoster] = useState<IRosterEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchRoster = async () => {
            try {
                // Public endpoint: no token required
                const response = await fetch('http://localhost:5000/api/players/roster');
                const data = await response.json();

                if (response.ok) {
                    setRoster(data);
                } else {
                    setError(data.message || "Failed to load global roster.");
                }
            } catch (error) {
                console.error("Roster Fetch Error:", error);
                setError("Could not connect to the API server.");
            } finally {
                setLoading(false);
            }
        };

        fetchRoster();
    }, []);

    if (loading) return <div id="register-container"><p style={{color: '#ffc107'}}>Loading global player roster...</p></div>;
    if (error) return <div id="register-container"><div className="message-error" style={{maxWidth: '600px'}}>{error}</div></div>;

    return (
        <div id="register-container" style={{alignItems: 'flex-start'}}>
            <div id="registration-card" style={{maxWidth: '1200px'}}>
                <h1 style={{marginBottom: '1rem'}}>Global Competitor Roster</h1>
                <p style={{marginBottom: '20px'}}>View all registered players and their DLS team details.</p>

                <table style={{width: '100%', borderCollapse: 'collapse', color: '#c9d1d9'}}>
                    <thead>
                        <tr style={{borderBottom: '2px solid #30363d'}}>
                            <th style={{padding: '10px', textAlign: 'left'}}>DLS Username</th>
                            <th style={{padding: '10px', textAlign: 'left'}}>Team Name</th>
                            <th style={{padding: '10px', textAlign: 'left'}}>Region</th>
                            <th style={{padding: '10px', textAlign: 'left'}}>Formation</th>
                            <th style={{padding: '10px', textAlign: 'center'}}>Champion</th>
                        </tr>
                    </thead>
                    <tbody>
                        {roster.length === 0 ? (
                            <tr><td colSpan={5} style={{textAlign: 'center', padding: '20px'}}>No players registered yet.</td></tr>
                        ) : (
                            roster.map(player => (
                                <tr key={player.id} style={{borderBottom: '1px solid #30363d'}}>
                                    <td style={{padding: '10px', fontWeight: 'bold', color: player.isChampion ? 'gold' : '#c9d1d9'}}>{player.dlsUsername}</td>
                                    <td style={{padding: '10px'}}>{player.teamName || '— Not Set —'}</td>
                                    <td style={{padding: '10px'}}>{player.region}</td>
                                    <td style={{padding: '10px'}}>{player.teamFormation || 'N/A'}</td>
                                    <td style={{padding: '10px', textAlign: 'center'}}>{player.isChampion ? '👑' : ''}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default GlobalRoster;