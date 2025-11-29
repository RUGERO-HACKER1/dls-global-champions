// frontend/src/interfaces/PlayerInterfaces.ts (UPDATED)

export type IPlayerRegion = 'AFRICA' | 'EUROPE' | 'ASIA' | 'AMERICAS';

// Define the full structure of the Player object for frontend use
export interface IPlayerProfile {
    id: number;
    dlsUsername: string;
    email: string;
    region: IPlayerRegion;
    isChampion: boolean;
    registeredSince: string;
    
    // --- NEW TEAM FIELDS ---
    teamName: string | null;
    teamFormation: string | null;
    teamLogoUrl: string | null;
    // -----------------------
}