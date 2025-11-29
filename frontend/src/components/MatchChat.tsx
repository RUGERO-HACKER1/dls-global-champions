// frontend/src/components/MatchChat.tsx (FINAL CLEAN VERSION)

import React, { useState, useEffect } from 'react';
// Import Timestamp type for precise type checking
import { db } from '../services/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, Timestamp } from 'firebase/firestore'; 

interface MatchChatProps {
    matchId: number;
    currentUserId: number;
    currentUsername: string;
}

interface Message {
    id: string;
    userId: number;
    dlsUsername: string;
    text: string;
    // FIX: Using the precise Timestamp type instead of 'any'
    timestamp: Timestamp; 
}

const MatchChat: React.FC<MatchChatProps> = ({ matchId, currentUserId, currentUsername }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');

    useEffect(() => {
        if (!matchId) return;

        const q = query(
            collection(db, `match_chats/${matchId}/messages`),
            orderBy('timestamp', 'asc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const msgs = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Message));
            setMessages(msgs);
        }, (error) => {
            console.error("Firestore Error:", error);
        });

        return () => unsubscribe();
    }, [matchId]);

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newMessage.trim() === '') return;

        try {
            await addDoc(collection(db, `match_chats/${matchId}/messages`), {
                userId: currentUserId,
                dlsUsername: currentUsername,
                text: newMessage,
                timestamp: serverTimestamp(),
            });
            setNewMessage('');
        } catch (error) {
            console.error("Error sending message:", error);
        }
    };

    return (
        <div style={{ border: '1px solid #30363d', height: '400px', display: 'flex', flexDirection: 'column', borderRadius: '8px', overflow: 'hidden' }}>
            <div style={{ flexGrow: 1, padding: '10px', overflowY: 'auto', background: '#0d1117' }}>
                {messages.length === 0 ? (
                    <p style={{ color: '#aeb8c3', textAlign: 'center', marginTop: '50px' }}>Start the match coordination chat!</p>
                ) : (
                    messages.map((msg) => (
                        <div key={msg.id} style={{
                            textAlign: msg.userId === currentUserId ? 'right' : 'left',
                            marginBottom: '10px'
                        }}>
                            <span style={{ fontSize: '0.75rem', color: '#aeb8c3' }}>
                                {msg.dlsUsername} - {msg.timestamp.toDate().toLocaleTimeString()} {/* Display time */}
                            </span>
                            <div style={{
                                background: msg.userId === currentUserId ? '#ffc107' : '#30363d',
                                color: msg.userId === currentUserId ? '#161b22' : '#c9d1d9',
                                padding: '8px',
                                borderRadius: '10px',
                                display: 'inline-block',
                                maxWidth: '80%'
                            }}>
                                {msg.text}
                            </div>
                        </div>
                    ))
                )}
            </div>

            <form onSubmit={sendMessage} style={{ display: 'flex', borderTop: '1px solid #30363d', background: '#161b22' }}>
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your match coordination message..."
                    className="input-field"
                    style={{ flexGrow: 1, border: 'none', background: 'transparent' }}
                />
                <button type="submit" className="submit-button" style={{ width: '80px', borderRadius: '0' }}>Send</button>
            </form>
        </div>
    );
};

export default MatchChat;