import { Request, Response } from 'express';
import { slackService } from '../services/slackService';
import { scheduleModel } from '../models/scheduleModel';
import { tokenModel } from '../models/tokenModel';

export class MessageController {
  async sendMessage(req: Request, res: Response): Promise<void> {
    try {
      const { teamId, channelId, message } = req.body;

      if (!teamId || !channelId || !message) {
        res.status(400).json({ error: 'Team ID, channel ID, and message are required' });
        return;
      }

      // Verify team is connected
      const token = await tokenModel.getTokenByTeamId(teamId);
      if (!token) {
        res.status(401).json({ error: 'Team not connected' });
        return;
      }

      const result = await slackService.sendMessage(teamId, channelId, message);

      if (result.ok) {
        res.json({
          success: true,
          message: 'Message sent successfully',
          data: result
        });
      } else {
        res.status(400).json({
          success: false,
          error: result.error || 'Failed to send message'
        });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      res.status(500).json({ error: 'Failed to send message' });
    }
  }

  async scheduleMessage(req: Request, res: Response): Promise<void> {
    try {
      const { teamId, channelId, channelName, message, scheduledFor } = req.body;

      if (!teamId || !channelId || !channelName || !message || !scheduledFor) {
        res.status(400).json({ error: 'All fields are required' });
        return;
      }

      // Verify team is connected
      const token = await tokenModel.getTokenByTeamId(teamId);
      if (!token) {
        res.status(401).json({ error: 'Team not connected' });
        return;
      }

      // Validate scheduled time
      const scheduledDate = new Date(scheduledFor);
      if (isNaN(scheduledDate.getTime()) || scheduledDate <= new Date()) {
        res.status(400).json({ error: 'Scheduled time must be in the future' });
        return;
      }

      const messageId = await scheduleModel.createScheduledMessage({
        teamId,
        channelId,
        channelName,
        message,
        scheduledFor: scheduledDate,
        sent: false
      });

      res.json({
        success: true,
        message: 'Message scheduled successfully',
        data: { messageId, scheduledFor: scheduledDate }
      });
    } catch (error) {
      console.error('Error scheduling message:', error);
      res.status(500).json({ error: 'Failed to schedule message' });
    }
  }

  async getScheduledMessages(req: Request, res: Response): Promise<void> {
    try {
      const { teamId } = req.params;

      if (!teamId) {
        res.status(400).json({ error: 'Team ID is required' });
        return;
      }

      const messages = await scheduleModel.getScheduledMessages(teamId);

      res.json({
        success: true,
        data: messages
      });
    } catch (error) {
      console.error('Error getting scheduled messages:', error);
      res.status(500).json({ error: 'Failed to get scheduled messages' });
    }
  }

  async cancelScheduledMessage(req: Request, res: Response): Promise<void> {
    try {
      const { messageId } = req.params;

      if (!messageId) {
        res.status(400).json({ error: 'Message ID is required' });
        return;
      }

      await scheduleModel.deleteScheduledMessage(parseInt(messageId));

      res.json({
        success: true,
        message: 'Scheduled message cancelled successfully'
      });
    } catch (error) {
      console.error('Error cancelling scheduled message:', error);
      res.status(500).json({ error: 'Failed to cancel scheduled message' });
    }
  }

  async getChannels(req: Request, res: Response): Promise<void> {
    try {
      const { teamId } = req.params;

      if (!teamId) {
        res.status(400).json({ error: 'Team ID is required' });
        return;
      }

      // Verify team is connected
      const token = await tokenModel.getTokenByTeamId(teamId);
      if (!token) {
        res.status(401).json({ error: 'Team not connected' });
        return;
      }

      const channels = await slackService.getChannels(teamId);

      res.json({
        success: true,
        data: channels
      });
    } catch (error) {
      console.error('Error getting channels:', error);
      res.status(500).json({ error: 'Failed to get channels' });
    }
  }
}

export const messageController = new MessageController(); 