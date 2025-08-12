import { Router } from 'express';
import { authController } from '../controllers/authController';

const router = Router();

// Initiate OAuth flow
router.get('/slack', authController.initiateOAuth.bind(authController));

// Handle OAuth callback
router.get('/slack/callback', authController.handleOAuthCallback.bind(authController));

// Get team information
router.get('/team/:teamId', authController.getTeamInfo.bind(authController));

// Disconnect team
router.delete('/team/:teamId', authController.disconnectTeam.bind(authController));

export default router; 