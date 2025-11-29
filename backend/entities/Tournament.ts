// backend/entities/Tournament.ts (FINAL CORRECTED VERSION)

import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne } from "typeorm";
import { Match } from "./Match"; 
import { League } from "./League"; 

@Entity("tournaments")
export class Tournament {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string; // e.g., "Africa Regional Qualifier - Q1"

    @Column({
        type: "enum",
        enum: ['AFRICA', 'EUROPE', 'ASIA', 'AMERICAS'],
    })
    region!: 'AFRICA' | 'EUROPE' | 'ASIA' | 'AMERICAS';

    @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
    startDate!: Date;

    @Column({ nullable: true })
    endDate!: Date;
    
    @Column({
        type: "enum",
        enum: ['PENDING', 'ACTIVE', 'COMPLETED', 'CANCELLED'],
        default: 'PENDING',
    })
    status!: 'PENDING' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
    
    // -------------------------------------------------------------
    // --- LEAGUE RELATIONSHIP (CRITICAL FIX FOR EXISTING DATA) ---
    // -------------------------------------------------------------
    
    @Column({ nullable: true }) // <--- FIX: Allows existing rows to have NULL (resolves QueryFailedError)
    leagueId!: number | null; // Must be nullable in TypeScript too

    @ManyToOne(() => League, league => league.tournaments) 
    league!: League;
    
    // --- MATCH RELATIONSHIP ---
    
    @OneToMany(() => Match, match => match.tournament)
    matches!: Match[];
}