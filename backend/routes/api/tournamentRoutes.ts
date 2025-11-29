// backend/routes/api/tournamentRoutes.ts (UPDATED)

import { Router } from 'express';
import { protect } from '../../middleware/authMiddleware'; // <-- IMPORT MIDDLEWARE
import { generateBracket, submitResult, getMatches } from '../../controllers/tournamentController'; // <-- NEW IMPORT

const router = Router();

// POST /api/tournament/generate (Admin/Initial Setup)
router.post('/generate', generateBracket); 

// POST /api/tournament/submit-result (Protected route for players)
router.post('/submit-result', protect, submitResult); // <-- NEW PROTECTED ROUTE
router.get('/schedule', getMatches); // <-- NEW PUBLIC READ ROUTE
router.post('/submit-result', protect, submitResult);

export default router;