// backend/server.ts (FIXED)

import express from 'express';
import cors from 'cors';
import { config as dotenvConfig } from 'dotenv';
import { AppDataSource } from './data-source'; 
import playerRoutes from './routes/api/playerRoutes';
import tournamentRoutes from './routes/api/tournamentRoutes';

dotenvConfig();

// Initialize the Express app
const app = express();

const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
app.use(cors({
    origin: '*', // Allows requests from any origin (temporary for dev)
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
}));
// Middleware
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));

// Global Champions API Routes
app.use('/api/players', playerRoutes); // Uses the default exported router
app.use('/api/tournament', tournamentRoutes);

const PORT = process.env.PORT || 5000;

// Function to initialize DB connection and start server
const initialize = async () => {
    try {
        // 1. Initialize PostgreSQL connection via TypeORM
        await AppDataSource.initialize();
        console.log("Database connection established successfully (PostgreSQL).");
        
        // 2. Start Express Server
        app.listen(PORT, () => {
            console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
            console.log(`Access API at http://localhost:${PORT}/api`);
        });

    } catch (error) {
        console.error("CRITICAL: Database connection failed or server startup error.", error);
        // Exit process if DB connection fails
        process.exit(1); 
    }
};

initialize();