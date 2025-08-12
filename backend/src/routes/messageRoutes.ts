import { Router } from 'express';
import { messageController } from '../controllers/messageController';

const router = Router();

// Send message immediately
router.post('/send', messageController.sendMessage.bind(messageController));

// Schedule message for later
router.post('/schedule', messageController.scheduleMessage.bind(messageController));

// Get scheduled messages for a team
router.get('/scheduled/:teamId', messageController.getScheduledMessages.bind(messageController));

// Cancel a scheduled message
router.delete('/scheduled/:messageId', messageController.cancelScheduledMessage.bind(messageController));

// Get channels for a team
router.get('/channels/:teamId', messageController.getChannels.bind(messageController));

export default router; 