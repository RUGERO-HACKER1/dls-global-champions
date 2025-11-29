// backend/controllers/tournamentController.ts

import { Request, Response } from 'express';
import { AppDataSource } from '../data-source';
import { Player } from '../entities/Player';
import { Match } from '../entities/Match';
import { Tournament } from '../entities/Tournament';
import { In } from 'typeorm'; // Needed for stable lookup in getMatches

// --- TypeORM Repositories ---
const playerRepository = AppDataSource.getRepository(Player);
const tournamentRepository = AppDataSource.getRepository(Tournament);
const matchRepository = AppDataSource.getRepository(Match);

// --- Match Result Submission Interface ---
interface MatchResultSubmission {
    matchId: number;
    scoreA: number;
    scoreB: number;
}

// --- Internal Bracket Advancement Logic ---
// Note: This logic assumes Match#tournament is correctly defined in Match.ts
const advanceWinner = async (completedMatch: Match, winnerId: number, tournament: Tournament) => {
    try {
        // Find the next available 'SCHEDULED' match in the tournament 
        // that still has a placeholder (playerA_ID = 0 or playerB_ID = 0).
        const nextRoundMatch = await matchRepository
            .createQueryBuilder("match")
            .where("match.tournamentId = :tId", { tId: tournament.id })
            .andWhere("match.status = :status", { status: 'SCHEDULED' })
            .andWhere("(match.playerA_ID = :pId OR match.playerB_ID = :pId)", { pId: 0 }) 
            .getOne();

        if (nextRoundMatch) {
            // Fill the open slot with the winner
            if (nextRoundMatch.playerA_ID === 0) {
                nextRoundMatch.playerA_ID = winnerId;
            } else if (nextRoundMatch.playerB_ID === 0) {
                nextRoundMatch.playerB_ID = winnerId;
            }
            await matchRepository.save(nextRoundMatch);
            console.log(`Tournament ${tournament.id}: Winner ${winnerId} advanced to match ${nextRoundMatch.id}.`);
        } else {
            console.log(`Tournament ${tournament.id}: No open slots found for winner ${winnerId}.`);
        }

    } catch (error) {
        console.error("Error advancing winner:", error);
    }
};

// =========================================================================
// PUBLIC CONTROLLER FUNCTIONS
// =========================================================================

/**
 * Generates the initial single-elimination bracket for a given region.
 */
export const generateBracket = async (req: Request, res: Response) => {
    const { region, tournamentName } = req.body; 

    if (!region || !tournamentName) {
        return res.status(400).json({ message: "Missing region or tournament name." });
    }

    try {
        // We need to tell TypeORM to expect 'region' as a valid enum type
        const players = await playerRepository.find({ where: { region: region as any } });
        let numPlayers = players.length;

        if (numPlayers < 2) {
            return res.status(400).json({ message: `Need at least 2 players to start a tournament in ${region}.` });
        }
        
        let bracketSize = 2;
        while (bracketSize < numPlayers) {
            bracketSize *= 2;
        }

        const newTournament = tournamentRepository.create({
            name: tournamentName,
            region: region as any, // Type assertion for the enum
            status: 'ACTIVE',
            startDate: new Date(),
        });
        const savedTournament = await tournamentRepository.save(newTournament);
        
        const shuffledPlayers = players.sort(() => 0.5 - Math.random());
        const matchesToCreate = [];
        
        // Generate Matches and Byes (First Round)
        for (let i = 0; i < bracketSize / 2; i++) {
            const playerA = shuffledPlayers[i];
            const playerB = shuffledPlayers[bracketSize - 1 - i];
            
            if (!playerA || !playerB) {
                const winningPlayer = playerA || playerB;
                
                if (winningPlayer) {
                    matchesToCreate.push(matchRepository.create({
                        tournamentId: savedTournament.id,
                        region: region as any,
                        playerA_ID: winningPlayer.id,
                        playerB_ID: 0, 
                        scoreA: 1, 
                        scoreB: 0, 
                        winnerID: winningPlayer.id,
                        scheduledTime: new Date(Date.now() + 60000), 
                        status: 'COMPLETED', 
                        screenshotUrl: 'Auto-Bye',
                    }));
                }
            } 
            else {
                matchesToCreate.push(matchRepository.create({
                    tournamentId: savedTournament.id,
                    region: region as any,
                    playerA_ID: playerA.id,
                    playerB_ID: playerB.id,
                    scheduledTime: new Date(Date.now() + (i * 3600000)), 
                    status: 'SCHEDULED',
                }));
            }
        }

        await matchRepository.save(matchesToCreate);

        return res.status(201).json({
            message: `Tournament '${tournamentName}' created successfully with ${numPlayers} players. Bracket size: ${bracketSize}.`,
            tournamentId: savedTournament.id,
            totalMatches: matchesToCreate.length,
        });

    } catch (error) {
        console.error("Error generating bracket:", error);
        return res.status(500).json({ message: "Server error during bracket generation." });
    }
};

/**
 * Allows an authenticated player to submit a match result.
 */
export const submitResult = async (req: Request, res: Response) => {
    // req.player is attached by the JWT middleware
    const { matchId, scoreA, scoreB }: MatchResultSubmission = req.body;
    const reportingPlayerId = req.player?.id;

    if (!reportingPlayerId) {
        return res.status(401).json({ message: "Authentication required." });
    }

    try {
        const match = await matchRepository.findOne({ 
            where: { id: matchId },
            relations: ['tournament'], 
        });

        if (!match || match.status !== 'SCHEDULED') {
            return res.status(404).json({ message: "Match not found or already completed." });
        }
        
        if (match.playerA_ID !== reportingPlayerId && match.playerB_ID !== reportingPlayerId) {
            return res.status(403).json({ message: "You are not a participant in this match." });
        }
        
        if (scoreA === scoreB) {
             return res.status(400).json({ message: "DLS match cannot end in a draw. Report a clear winner." });
        }

        const winnerId = scoreA > scoreB ? match.playerA_ID : match.playerB_ID;

        // 3. Update Match Record
        match.scoreA = scoreA;
        match.scoreB = scoreB;
        match.winnerID = winnerId;
        match.status = 'PENDING_RESULT';
        match.resultReportedAt = new Date();
        
        await matchRepository.save(match);
        
        // 4. Bracket Advancement Logic
        await advanceWinner(match, winnerId, match.tournament);

        return res.status(200).json({
            message: `Result submitted successfully! Match ${matchId} updated. Winner (${winnerId}) advanced.`,
            newStatus: 'PENDING_RESULT', // Keep status pending review
        });

    } catch (error) {
        console.error("Error submitting result:", error);
        return res.status(500).json({ message: "Server error during result submission." });
    }
};

/**
 * Allows any user to fetch the active match schedule.
 */
export const getMatches = async (req: Request, res: Response) => {
    const requestedRegion = req.query.region as string; 

    // Type assertion is necessary since query parameters are strings
    const activeTournament = await AppDataSource.getRepository(Tournament).findOne({
        where: { region: requestedRegion as any, status: 'ACTIVE' } 
    });

    if (!activeTournament) {
        return res.status(404).json({ message: `No active tournament found for ${requestedRegion}.` });
    }

    try {
        const matches = await matchRepository.find({
            where: { tournamentId: activeTournament.id },
            order: { scheduledTime: 'ASC' }, 
        });

        const playerIds = matches.flatMap(m => [m.playerA_ID, m.playerB_ID]).filter(id => id !== 0);
        const uniquePlayerIds = [...new Set(playerIds)];

        // Use .find() with In operator for stable Player lookup
        const playersMap = await AppDataSource.getRepository(Player)
            .find({ 
                where: { id: In(uniquePlayerIds) }, 
                select: ['id', 'dlsUsername'] as any 
            })
            .then(players => new Map(players.map(p => [p.id, p.dlsUsername])));

        const matchesWithUsernames = matches.map(match => ({
            ...match,
            playerA_Username: playersMap.get(match.playerA_ID) || 'TBD',
            playerB_Username: playersMap.get(match.playerB_ID) || 'TBD',
        }));


        return res.status(200).json({
            tournamentName: activeTournament.name,
            matches: matchesWithUsernames,
        });

    } catch (error) {
        console.error("Error fetching matches:", error);
        return res.status(500).json({ message: "Server error fetching matches." });
    }
};