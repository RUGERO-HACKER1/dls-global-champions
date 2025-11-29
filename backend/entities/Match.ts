// backend/entities/Match.ts (FULL AND CORRECTED)

import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { Player } from "./Player"; // Import Player for foreign key relationship
import { Tournament } from "./Tournament"; // Import Tournament for foreign key relationship

// ------------------------------------
// IMatch Interface definition
// ------------------------------------
export interface IMatch {
    id: number;
    playerA_ID: number;
    playerB_ID: number;
    tournamentId: number; // New: Foreign Key ID
    region: 'AFRICA' | 'EUROPE' | 'ASIA' | 'AMERICAS';
    scheduledTime: Date;
    status: 'SCHEDULED' | 'IN_PLAY' | 'PENDING_RESULT' | 'COMPLETED' | 'DISPUTED';
    scoreA: number | null;
    scoreB: number | null;
    winnerID: number | null;
    resultReportedAt: Date | null;
    screenshotUrl: string | null;
    // Relationships (optional in interface)
    playerA?: Player; 
    playerB?: Player;
    tournament?: Tournament; // New: Relationship
}
// ------------------------------------

@Entity("matches")
export class Match implements IMatch {
    @PrimaryGeneratedColumn()
    id!: number;

    // Player A Foreign Key ID
    @Column()
    playerA_ID!: number;

    // Player B Foreign Key ID
    @Column()
    playerB_ID!: number;

    // Tournament Foreign Key ID (New)
    @Column()
    tournamentId!: number;

    @Column({
        type: "enum",
        enum: ['AFRICA', 'EUROPE', 'ASIA', 'AMERICAS'],
    })
    region!: 'AFRICA' | 'EUROPE' | 'ASIA' | 'AMERICAS';

    @Column({ type: "timestamp" })
    scheduledTime!: Date;

    @Column({
        type: "enum",
        enum: ['SCHEDULED', 'IN_PLAY', 'PENDING_RESULT', 'COMPLETED', 'DISPUTED'],
        default: 'SCHEDULED',
    })
    status!: 'SCHEDULED' | 'IN_PLAY' | 'PENDING_RESULT' | 'COMPLETED' | 'DISPUTED';

    @Column({ type: "int", nullable: true })
    scoreA!: number | null;

    @Column({ type: "int", nullable: true })
    scoreB!: number | null;

    @Column({ type: "int", nullable: true })
    winnerID!: number | null;

    @Column({ type: "timestamp", nullable: true })
    resultReportedAt!: Date | null;

    @Column({ 
        type: "varchar", 
        nullable: true,
    })
    screenshotUrl!: string | null;

    // ------------------------------------
    // Relationships (ManyToOne)
    // ------------------------------------
    
    // Relationship to Tournament (A Match belongs to One Tournament)
    @ManyToOne(() => Tournament, tournament => tournament.matches)
    tournament!: Tournament; // Relationship definition
    
    // Relationship to Player A
    @ManyToOne(() => Player, player => player.matchesAsPlayerA)
    playerA!: Player;

    // Relationship to Player B
    @ManyToOne(() => Player, player => player.matchesAsPlayerB)
    playerB!: Player;
}