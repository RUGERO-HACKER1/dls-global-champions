// backend/routes/api/playerRoutes.ts (UPDATED)

import { Router } from 'express';
import { registerPlayer, loginPlayer, getPlayerProfile, updatePlayerProfile, getGlobalRoster } from '../../controllers/playerController'; // <-- NEW IMPORT
import { protect } from '../../middleware/authMiddleware'; 

const router = Router();

// Public Routes
router.post('/register', registerPlayer);
router.post('/login', loginPlayer);

// GET /api/players/roster <-- NEW PUBLIC ROUTE
router.get('/roster', getGlobalRoster); 

// Private Routes (Protected by JWT Middleware)
router.get('/profile', protect, getPlayerProfile); 
router.put('/update', protect, updatePlayerProfile); 

export default router;