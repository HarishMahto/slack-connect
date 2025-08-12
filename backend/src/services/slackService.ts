import axios from 'axios';
import { slackConfig } from '../config/slackConfig';
import { tokenModel, SlackToken } from '../models/tokenModel';
import { config } from '../config/env';

export interface SlackChannel {
  id: string;
  name: string;
  isPrivate: boolean;
  isChannel: boolean;
  isGroup: boolean;
  isIm: boolean;
}

export interface SlackMessageResponse {
  ok: boolean;
  channel?: string;
  ts?: string;
  error?: string;
}

class SlackService {
  private async refreshTokenIfNeeded(teamId: string): Promise<string> {
    const token = await tokenModel.getTokenByTeamId(teamId);
    if (!token) {
      throw new Error('No token found for team');
    }

    // Check if token is expired (with 5 minute buffer)
    const now = Date.now();
    const bufferTime = 5 * 60 * 1000; // 5 minutes in milliseconds

    if (now >= token.expiresAt - bufferTime) {
      // Token is expired or will expire soon, refresh it
      if (token.refreshToken) {
        try {
          const response = await axios.post(slackConfig.oauth.tokenUrl, {
            client_id: config.slack.clientId,
            client_secret: config.slack.clientSecret,
            grant_type: 'refresh_token',
            refresh_token: token.refreshToken
          });

          if (response.data.ok) {
            const newToken: Partial<SlackToken> = {
              accessToken: response.data.access_token,
              expiresAt: Date.now() + (response.data.expires_in * 1000)
            };

            if (response.data.refresh_token) {
              newToken.refreshToken = response.data.refresh_token;
            }

            await tokenModel.updateToken(teamId, newToken);
            return response.data.access_token;
          } else {
            throw new Error('Failed to refresh token');
          }
        } catch (error) {
          console.error('Error refreshing token:', error);
          throw new Error('Failed to refresh token');
        }
      } else {
        throw new Error('No refresh token available');
      }
    }

    return token.accessToken;
  }

  async getChannels(teamId: string): Promise<SlackChannel[]> {
    const accessToken = await this.refreshTokenIfNeeded(teamId);

    try {
      const response = await axios.get(`${slackConfig.api.baseUrl}${slackConfig.api.endpoints.conversationsList}`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        },
        params: {
          types: 'public_channel,private_channel,mpim,im'
        }
      });

      if (response.data.ok) {
        return response.data.channels.map((channel: any) => ({
          id: channel.id,
          name: channel.name || channel.user || 'Direct Message',
          isPrivate: channel.is_private || false,
          isChannel: channel.is_channel || false,
          isGroup: channel.is_group || false,
          isIm: channel.is_im || false
        }));
      } else {
        throw new Error(response.data.error || 'Failed to fetch channels');
      }
    } catch (error) {
      console.error('Error fetching channels:', error);
      throw new Error('Failed to fetch channels');
    }
  }

  async sendMessage(teamId: string, channelId: string, message: string): Promise<SlackMessageResponse> {
    const accessToken = await this.refreshTokenIfNeeded(teamId);

    try {
      const response = await axios.post(`${slackConfig.api.baseUrl}${slackConfig.api.endpoints.chatPostMessage}`, {
        channel: channelId,
        text: message
      }, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.data.ok) {
        return {
          ok: true,
          channel: response.data.channel,
          ts: response.data.ts
        };
      } else {
        return {
          ok: false,
          error: response.data.error || 'Failed to send message'
        };
      }
    } catch (error) {
      console.error('Error sending message:', error);
      return {
        ok: false,
        error: 'Failed to send message'
      };
    }
  }

  async testConnection(teamId: string): Promise<boolean> {
    const accessToken = await this.refreshTokenIfNeeded(teamId);

    try {
      const response = await axios.get(`${slackConfig.api.baseUrl}${slackConfig.api.endpoints.authTest}`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      return response.data.ok;
    } catch (error) {
      console.error('Error testing connection:', error);
      return false;
    }
  }
}

export const slackService = new SlackService(); 