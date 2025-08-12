import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';

export interface SlackToken {
  id?: number;
  teamId: string;
  teamName: string;
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
  createdAt: Date;
  updatedAt: Date;
}

// Database row interface matching the table structure
interface TokenRow {
  id: number;
  team_id: string;
  team_name: string;
  access_token: string;
  refresh_token: string | null;
  expires_at: number;
  created_at: string;
  updated_at: string;
}

// Type guard to check if a row is a valid TokenRow
function isTokenRow(row: any): row is TokenRow {
  return row &&
    typeof row.id === 'number' &&
    typeof row.team_id === 'string' &&
    typeof row.team_name === 'string' &&
    typeof row.access_token === 'string' &&
    (row.refresh_token === null || typeof row.refresh_token === 'string') &&
    typeof row.expires_at === 'number' &&
    typeof row.created_at === 'string' &&
    typeof row.updated_at === 'string';
}

// Helper function to convert database row to SlackToken
function rowToToken(row: TokenRow): SlackToken {
  return {
    id: row.id,
    teamId: row.team_id,
    teamName: row.team_name,
    accessToken: row.access_token,
    refreshToken: row.refresh_token || undefined,
    expiresAt: row.expires_at,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at)
  };
}

class TokenModel {
  private db: sqlite3.Database;

  constructor() {
    const dbPath = path.resolve(__dirname, '../../database/tokens.db');
    this.db = new sqlite3.Database(dbPath);
    this.initTable();
  }

  private initTable(): void {
    const sql = `
      CREATE TABLE IF NOT EXISTS slack_tokens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        team_id TEXT UNIQUE NOT NULL,
        team_name TEXT NOT NULL,
        access_token TEXT NOT NULL,
        refresh_token TEXT,
        expires_at INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    this.db.run(sql, (err: any) => {
      if (err) {
        console.error('Error creating tokens table:', err);
      }
    });
  }

  async saveToken(token: Omit<SlackToken, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
    const sql = `
      INSERT OR REPLACE INTO slack_tokens 
      (team_id, team_name, access_token, refresh_token, expires_at, updated_at)
      VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `;

    return new Promise((resolve, reject) => {
      this.db.run(sql, [
        token.teamId,
        token.teamName,
        token.accessToken,
        token.refreshToken,
        token.expiresAt
      ], function (err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.lastID);
        }
      });
    });
  }

  async getTokenByTeamId(teamId: string): Promise<SlackToken | null> {
    const sql = 'SELECT * FROM slack_tokens WHERE team_id = ?';

    return new Promise((resolve, reject) => {
      this.db.get(sql, [teamId], (err, row) => {
        if (err) {
          reject(err);
        } else if (row && isTokenRow(row)) {
          resolve(rowToToken(row));
        } else {
          resolve(null);
        }
      });
    });
  }

  async updateToken(teamId: string, updates: Partial<SlackToken>): Promise<void> {
    const fields = Object.keys(updates).filter(key => key !== 'id' && key !== 'teamId');
    const setClause = fields.map(field => `${field.replace(/([A-Z])/g, '_$1').toLowerCase()} = ?`).join(', ');
    const sql = `UPDATE slack_tokens SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE team_id = ?`;

    const values = [...fields.map(field => updates[field as keyof SlackToken]), teamId];

    return new Promise((resolve, reject) => {
      this.db.run(sql, values, (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  async deleteToken(teamId: string): Promise<void> {
    const sql = 'DELETE FROM slack_tokens WHERE team_id = ?';

    return new Promise((resolve, reject) => {
      this.db.run(sql, [teamId], (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  async getAllTokens(): Promise<SlackToken[]> {
    const sql = 'SELECT * FROM slack_tokens';

    return new Promise((resolve, reject) => {
      this.db.all(sql, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          const validRows = rows.filter(isTokenRow);
          resolve(validRows.map(rowToToken));
        }
      });
    });
  }
}

export const tokenModel = new TokenModel(); 