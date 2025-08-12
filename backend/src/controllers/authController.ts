import { Request, Response } from 'express';
import axios from 'axios';
import { config } from '../config/env';
import { slackConfig } from '../config/slackConfig';
import { tokenModel } from '../models/tokenModel';

export class AuthController {
  async initiateOAuth(req: Request, res: Response): Promise<void> {
    try {
      const authUrl = `${slackConfig.oauth.authorizeUrl}?client_id=${config.slack.clientId}&scope=${slackConfig.oauth.scopes}&redirect_uri=${config.slack.redirectUri}`;
      res.redirect(authUrl);
    } catch (error) {
      console.error('Error initiating OAuth:', error);
      res.status(500).json({ error: 'Failed to initiate OAuth' });
    }
  }

  async handleOAuthCallback(req: Request, res: Response): Promise<void> {
    try {
      const { code } = req.query;

      if (!code || typeof code !== 'string') {
        res.status(400).json({ error: 'Authorization code is required' });
        return;
      }

      // Exchange code for access token
      const tokenResponse = await axios.post(slackConfig.oauth.tokenUrl, {
        client_id: config.slack.clientId,
        client_secret: config.slack.clientSecret,
        code,
        redirect_uri: config.slack.redirectUri
      });

      if (tokenResponse.data.ok) {
        const {
          access_token,
          refresh_token,
          expires_in,
          team: { id: teamId, name: teamName }
        } = tokenResponse.data;

        // Calculate expiration time
        const expiresAt = Date.now() + (expires_in * 1000);

        // Save token to database
        await tokenModel.saveToken({
          teamId,
          teamName,
          accessToken: access_token,
          refreshToken: refresh_token,
          expiresAt
        });

        // Redirect to frontend with success
        res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard?success=true&team=${teamName}`);
      } else {
        console.error('Slack OAuth error:', tokenResponse.data.error);
        res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/?error=oauth_failed`);
      }
    } catch (error) {
      console.error('Error handling OAuth callback:', error);
      res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/?error=oauth_failed`);
    }
  }

  async getTeamInfo(req: Request, res: Response): Promise<void> {
    try {
      const { teamId } = req.params;

      if (!teamId) {
        res.status(400).json({ error: 'Team ID is required' });
        return;
      }

      const token = await tokenModel.getTokenByTeamId(teamId);

      if (!token) {
        res.status(404).json({ error: 'Team not found' });
        return;
      }

      res.json({
        teamId: token.teamId,
        teamName: token.teamName,
        isConnected: true
      });
    } catch (error) {
      console.error('Error getting team info:', error);
      res.status(500).json({ error: 'Failed to get team info' });
    }
  }

  async disconnectTeam(req: Request, res: Response): Promise<void> {
    try {
      const { teamId } = req.params;

      if (!teamId) {
        res.status(400).json({ error: 'Team ID is required' });
        return;
      }

      await tokenModel.deleteToken(teamId);

      res.json({ message: 'Team disconnected successfully' });
    } catch (error) {
      console.error('Error disconnecting team:', error);
      res.status(500).json({ error: 'Failed to disconnect team' });
    }
  }
}

export const authController = new AuthController(); 