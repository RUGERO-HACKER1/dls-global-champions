// frontend/src/pages/Profile.tsx

import React, { useState, useEffect } from 'react';

// Define the shape of the data we expect from the protected API
interface IProfileData {
    id: number;
    dlsUsername: string;
    region: 'AFRICA' | 'EUROPE' | 'ASIA' | 'AMERICAS';
    isChampion: boolean;
    registeredSince: string; // Date string
}

const Profile: React.FC = () => {
    const [profile, setProfile] = useState<IProfileData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            const token = localStorage.getItem('dls_user_token');

            if (!token) {
                // Redirect to login if no token is found
                setError("You are not logged in. Please log in to view your profile.");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch('http://localhost:5000/api/players/profile', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        // CRUCIAL: Send the JWT in the Authorization header
                        'Authorization': `Bearer ${token}`, 
                    },
                });

                const data = await response.json();

                if (response.ok) {
                    setProfile(data);
                } else {
                    // This handles 401 Unauthorized errors from our backend middleware
                    setError(data.message || 'Failed to fetch profile. Session expired.');
                    localStorage.removeItem('dls_user_token'); // Clear bad token
                }
            } catch (err) {
                console.error("Network error during profile fetch:", err);
                setError("Could not connect to the API server.");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []); // Empty dependency array means this runs once on component mount

    if (loading) {
        return <div id="register-container"><p style={{color: '#ffc107'}}>Loading player profile...</p></div>;
    }

    if (error) {
        return (
            <div id="register-container">
                <div className="message-error" style={{textAlign: 'center', maxWidth: '500px'}}>
                    <h2>Access Denied</h2>
                    <p>{error}</p>
                    <p>Please <a href="/login" style={{color: '#ffc107', textDecoration: 'underline'}}>log in</a> again.</p>
                </div>
            </div>
        );
    }

    if (!profile) {
        return <div id="register-container"><p>No profile data available.</p></div>;
    }

    // Format the date for cleaner display
    const formattedDate = new Date(profile.registeredSince).toLocaleDateString();

    return (
        <div id="register-container">
            <div id="registration-card" style={{ maxWidth: '600px', padding: '40px' }}>
                <h1 style={{ marginBottom: '1rem', fontSize: '2rem' }}>{profile.dlsUsername}'s Profile 👑</h1>
                <p style={{textAlign: 'left', marginBottom: '2rem'}}>Welcome to your personalized DLS Global Champions portal.</p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', textAlign: 'left' }}>
                    
                    <div className="profile-detail">
                        <label className="input-label">Player ID:</label>
                        <p style={{margin: 0, fontWeight: 'bold'}}>{profile.id}</p>
                    </div>

                    <div className="profile-detail">
                        <label className="input-label">Region:</label>
                        <p style={{margin: 0, fontWeight: 'bold', color: '#ffc107'}}>{profile.region}</p>
                    </div>

                    <div className="profile-detail">
                        <label className="input-label">Status:</label>
                        <p style={{margin: 0, fontWeight: 'bold', color: profile.isChampion ? 'gold' : '#aeb8c3'}}>
                            {profile.isChampion ? 'Ultimate Champion!' : 'Competitor'}
                        </p>
                    </div>

                    <div className="profile-detail">
                        <label className="input-label">Member Since:</label>
                        <p style={{margin: 0}}>{formattedDate}</p>
                    </div>
                </div>

                <div style={{marginTop: '30px', borderTop: '1px solid #30363d', paddingTop: '20px'}}>
                    <h3 style={{fontSize: '1.25rem', color: '#c9d1d9'}}>Your Next Steps</h3>
                    <p>Check the Match Schedule to find your next opponent. 

[Image of a soccer ball and trophy]
</p>
                </div>
            </div>
        </div>
    );
};

export default Profile;