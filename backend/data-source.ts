// backend/data-source.ts (FIXED)

import "reflect-metadata";
import { DataSource } from "typeorm";
import { Player } from "./entities/Player"; 
import { Match } from "./entities/Match";
import { Tournament } from "./entities/Tournament"; // <-- 1. ADD THIS IMPORT
import { League } from "./entities/League"; // Should be imported

// Load environment variables from .env
import { config as dotenvConfig } from "dotenv"; 
dotenvConfig();

// Note: Using the non-null assertion operator (!) for env vars because we assume they are set in .env
export const AppDataSource = new DataSource({
    type: "postgres", 
    host: process.env.DB_HOST!,
    port: parseInt(process.env.DB_PORT || "5432"),
    username: process.env.DB_USER!,
    password: process.env.DB_PASSWORD!,
    database: process.env.DB_NAME!,
    
    // List of all database tables (Entities)
    entities: [Player, Match , Tournament , League], 
    
    synchronize: true,
    logging: false,
});