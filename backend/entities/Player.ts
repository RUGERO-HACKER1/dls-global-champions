// backend/entities/Player.ts (FINAL CORRECTED VERSION with explicit types)

import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Match } from "./Match"; 
import * as bcrypt from 'bcrypt';

// ------------------------------------
// IPlayer Interface Definition 
// ------------------------------------
export interface IPlayer {
    id: number;
    dlsUsername: string;
    region: 'AFRICA' | 'EUROPE' | 'ASIA' | 'AMERICAS';
    email: string;
    whatsappNumber: string;
    isVerified: boolean;
    isChampion: boolean;
    registrationDate: Date;
    passwordHash: string;
    role: 'PLAYER' | 'ADMIN';
    teamName: string | null;
    teamFormation: string | null;
    teamLogoUrl: string | null;
    matchesAsPlayerA?: Match[];
    matchesAsPlayerB?: Match[];
}
// ------------------------------------

@Entity("players")
export class Player implements IPlayer {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ unique: true })
    dlsUsername!: string;

    @Column({
        type: "enum",
        enum: ['AFRICA', 'EUROPE', 'ASIA', 'AMERICAS'],
        default: 'AFRICA',
    })
    region!: 'AFRICA' | 'EUROPE' | 'ASIA' | 'AMERICAS';

    @Column({ unique: true })
    email!: string;

    @Column()
    whatsappNumber!: string;
    
    // --- NEW TEAM IDENTITY FIELDS (CRITICAL FIX: Added type: "varchar") ---
    @Column({ nullable: true, type: "varchar" }) 
    teamName!: string | null; 

    @Column({ nullable: true, type: "varchar" }) 
    teamFormation!: string | null;

    @Column({ nullable: true, type: "varchar" }) 
    teamLogoUrl!: string | null;
    // ---------------------------------------------------------------------

    // --- AUTH & STATUS FIELDS ---
    @Column({ select: false })
    passwordHash!: string; 

    @Column({ default: false })
    isVerified!: boolean;

    @Column({ default: false })
    isChampion!: boolean;
    
    @Column({
        type: "enum",
        enum: ['PLAYER', 'ADMIN'],
        default: 'PLAYER',
    })
    role!: 'PLAYER' | 'ADMIN'; 
    
    @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
    registrationDate!: Date;
    
    // --- RELATIONSHIPS ---
    @OneToMany(() => Match, match => match.playerA)
    matchesAsPlayerA!: Match[];

    @OneToMany(() => Match, match => match.playerB)
    matchesAsPlayerB!: Match[];
}