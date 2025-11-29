// backend/middleware/authMiddleware.ts

import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';

// Define a custom Request interface to attach user data after authentication
// We need to extend the Express Request interface
declare global {
    namespace Express {
        interface Request {
            player?: { 
                id: number; 
                dlsUsername: string; 
                region: string; 
            };
        }
    }
}

// NOTE: Ensure this matches the secret in your .env file!
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_for_dev_only'; 

export const protect = (req: Request, res: Response, next: NextFunction) => {
    let token;

    // 1. Check if token exists in the 'Authorization' header (Bearer <token>)
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            // Get token from header (format: 'Bearer <token>')
            token = req.headers.authorization.split(' ')[1];

            // 2. Verify token
            const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;

            // 3. Attach decoded player information to the request object
            // This allows subsequent controllers to know who the user is.
            req.player = {
                id: decoded.id,
                dlsUsername: decoded.dlsUsername,
                region: decoded.region
            };

            next(); // Proceed to the next middleware or controller

        } catch (error) {
            console.error('JWT Verification Failed:', error);
            // If verification fails (e.g., token expired, wrong signature)
            return res.status(401).json({ message: 'Not authorized, token failed or expired.' });
        }
    }

    if (!token) {
        // If no token is provided in the header
        return res.status(401).json({ message: 'Not authorized, no token provided.' });
    }
};