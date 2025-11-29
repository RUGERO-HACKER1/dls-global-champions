// backend/controllers/playerController.ts (FINAL CONSOLIDATED VERSION)

import { Request, Response } from 'express';
import { AppDataSource } from '../data-source';
import { Player } from '../entities/Player'; 
import * as bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const playerRepository = AppDataSource.getRepository(Player);
// NOTE: Ensure this secret is set in your .env file!
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_for_dev_only'; 

// --- Interfaces ---
interface RegistrationBody { 
    dlsUsername: string;
    region: 'AFRICA' | 'EUROPE' | 'ASIA' | 'AMERICAS';
    email: string;
    whatsappNumber: string;
    password: string;
    feeCurrency: string;
    feeAmount: number;
}

interface LoginBody {
    email: string;
    password: string;
}

interface UpdateBody {
    teamName: string;
    teamFormation: string;
    teamLogoUrl: string;
}

// --- Internal Payment Simulation ---
const processPayment = async (currency: string, amount: number, email: string, phone: string): Promise<boolean> => {
    console.log(`[PAYMENT SIMULATION] Attempting to charge ${amount} ${currency} for ${email}...`);
    return true; 
}

// =========================================================================
// 1. REGISTRATION (Public)
// =========================================================================
export const registerPlayer = async (req: Request<{}, {}, RegistrationBody>, res: Response) => {
    const { dlsUsername, region, email, whatsappNumber, password, feeCurrency, feeAmount } = req.body;

    if (!dlsUsername || !email || !password || !whatsappNumber) {
        return res.status(400).json({ message: "Missing required fields." });
    }

    try {
        const existingPlayer = await playerRepository.findOne({ where: [{ email }, { dlsUsername }] });
        if (existingPlayer) {
            return res.status(409).json({ message: "Email or DLS Username already registered." });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        const paymentSuccessful = await processPayment(feeCurrency, feeAmount, email, whatsappNumber);
        
        if (!paymentSuccessful) {
             return res.status(402).json({ message: "Payment failed. Please try again." });
        }
        
        const newPlayer = playerRepository.create({
            dlsUsername,
            region,
            email,
            whatsappNumber,
            passwordHash,
            isVerified: true, 
        });

        await playerRepository.save(newPlayer);
        
        return res.status(201).json({ 
            message: "Registration successful and payment confirmed!",
            player: { id: newPlayer.id, dlsUsername: newPlayer.dlsUsername, region: newPlayer.region }
        });

    } catch (error) {
        console.error("Registration Error:", error);
        return res.status(500).json({ message: "Server error during registration." });
    }
};

// =========================================================================
// 2. LOGIN (Public)
// =========================================================================
export const loginPlayer = async (req: Request<{}, {}, LoginBody>, res: Response) => {
    const { email, password } = req.body;

    const player = await playerRepository.findOne({ 
        where: { email },
        select: ['id', 'email', 'dlsUsername', 'passwordHash', 'region', 'role'] // Include role for JWT
    });

    if (!player) {
        return res.status(401).json({ message: "Invalid credentials: Player not found." });
    }

    const isMatch = await bcrypt.compare(password, player.passwordHash);

    if (!isMatch) {
        return res.status(401).json({ message: "Invalid credentials: Password incorrect." });
    }

    const payload = {
        id: player.id,
        dlsUsername: player.dlsUsername,
        region: player.region,
        role: player.role
    };

    const token = jwt.sign(
        payload,
        JWT_SECRET,
        { expiresIn: '1d' } 
    );

    return res.status(200).json({
        message: "Login successful!",
        token: token,
        player: { id: player.id, dlsUsername: player.dlsUsername, region: player.region, role: player.role }
    });
};

// =========================================================================
// 3. GET PROFILE (Protected)
// =========================================================================
export const getPlayerProfile = async (req: Request, res: Response) => {
    if (!req.player || !req.player.id) {
        return res.status(401).json({ message: "Not authorized. Player ID not found in token." });
    }

    try {
        // Fetch all fields including new team fields for display
        const player = await playerRepository.findOne({ 
            where: { id: req.player.id },
        });

        if (!player) {
            return res.status(404).json({ message: "Player profile not found." });
        }

        // Exclude sensitive data automatically via the Player entity definition's select: false
        return res.status(200).json(player);

    } catch (error) {
        console.error("Error fetching profile:", error);
        return res.status(500).json({ message: "Server error fetching profile." });
    }
};

// =========================================================================
// 4. UPDATE PROFILE / TEAM DETAILS (Protected)
// =========================================================================
export const updatePlayerProfile = async (req: Request, res: Response) => {
    const playerId = req.player?.id; 
    const { teamName, teamFormation, teamLogoUrl }: UpdateBody = req.body;

    if (!playerId) {
        return res.status(401).json({ message: "Authentication required." });
    }

    try {
        const player = await playerRepository.findOne({ where: { id: playerId } });
        
        if (!player) {
            return res.status(404).json({ message: "Player not found." });
        }

        // Apply updates from the frontend form
        player.teamName = teamName || null;
        player.teamFormation = teamFormation || null;
        player.teamLogoUrl = teamLogoUrl || null; // Accept null if the client sends empty string
        
        await playerRepository.save(player);

        return res.status(200).json({ message: "Team details saved successfully." });

    } catch (error) {
        console.error("Error updating profile:", error);
        return res.status(500).json({ message: "Server error during profile update." });
    }
};

// =========================================================================
// 5. GET GLOBAL ROSTER (Public - Next Feature)
// =========================================================================
export const getGlobalRoster = async (req: Request, res: Response) => {
    try {
        // Fetch players and select only public fields
        const roster = await playerRepository.find({
            select: ['id', 'dlsUsername', 'region', 'teamName', 'teamFormation', 'teamLogoUrl', 'isChampion'],
            order: { dlsUsername: 'ASC' }
        });

        return res.status(200).json(roster);
    } catch (error) {
        console.error("Error fetching global roster:", error);
        return res.status(500).json({ message: "Server error fetching roster." });
    }
};