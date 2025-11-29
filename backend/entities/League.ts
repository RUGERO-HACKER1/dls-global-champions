// backend/entities/League.ts

import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Tournament } from "./Tournament"; 

@Entity("leagues")
export class League {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ unique: true })
    leagueName!: string; // e.g., "Season 1 - Global Championship"

    @Column()
    startDate!: Date;

    @Column()
    endDate!: Date;
    
    // Relationship to Tournaments (A League may contain multiple regional brackets/tournaments)
    @OneToMany(() => Tournament, tournament => tournament.league)
    tournaments!: Tournament[];
}