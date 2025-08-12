import sqlite3 from 'sqlite3';
import path from 'path';

export interface ScheduledMessage {
  id?: number;
  teamId: string;
  channelId: string;
  channelName: string;
  message: string;
  scheduledFor: Date;
  sent: boolean;
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Database row interface matching the table structure
interface ScheduleRow {
  id: number;
  team_id: string;
  channel_id: string;
  channel_name: string;
  message: string;
  scheduled_for: string;
  sent: number; // SQLite stores booleans as integers
  sent_at: string | null;
  created_at: string;
  updated_at: string;
}

// Type guard to check if a row is a valid ScheduleRow
function isScheduleRow(row: any): row is ScheduleRow {
  return row &&
    typeof row.id === 'number' &&
    typeof row.team_id === 'string' &&
    typeof row.channel_id === 'string' &&
    typeof row.channel_name === 'string' &&
    typeof row.message === 'string' &&
    typeof row.scheduled_for === 'string' &&
    typeof row.sent === 'number' &&
    (row.sent_at === null || typeof row.sent_at === 'string') &&
    typeof row.created_at === 'string' &&
    typeof row.updated_at === 'string';
}

// Helper function to convert database row to ScheduledMessage
function rowToScheduledMessage(row: ScheduleRow): ScheduledMessage {
  return {
    id: row.id,
    teamId: row.team_id,
    channelId: row.channel_id,
    channelName: row.channel_name,
    message: row.message,
    scheduledFor: new Date(row.scheduled_for),
    sent: row.sent === 1,
    sentAt: row.sent_at ? new Date(row.sent_at) : undefined,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at)
  };
}

class ScheduleModel {
  private db: sqlite3.Database;

  constructor() {
    const dbPath = path.resolve(__dirname, '../../database/schedules.db');
    this.db = new sqlite3.Database(dbPath);
    this.initTable();
  }

  private initTable(): void {
    const sql = `
      CREATE TABLE IF NOT EXISTS scheduled_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        team_id TEXT NOT NULL,
        channel_id TEXT NOT NULL,
        channel_name TEXT NOT NULL,
        message TEXT NOT NULL,
        scheduled_for DATETIME NOT NULL,
        sent BOOLEAN DEFAULT FALSE,
        sent_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    this.db.run(sql, (err: any) => {
      if (err) {
        console.error('Error creating scheduled_messages table:', err);
      }
    });
  }

  async createScheduledMessage(message: Omit<ScheduledMessage, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
    const sql = `
      INSERT INTO scheduled_messages 
      (team_id, channel_id, channel_name, message, scheduled_for, sent, sent_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    return new Promise((resolve, reject) => {
      this.db.run(sql, [
        message.teamId,
        message.channelId,
        message.channelName,
        message.message,
        message.scheduledFor.toISOString(),
        message.sent ? 1 : 0,
        message.sentAt?.toISOString() || null
      ], function (err: any) {
        if (err) {
          reject(err);
        } else {
          resolve(this.lastID);
        }
      });
    });
  }

  async getScheduledMessages(teamId: string): Promise<ScheduledMessage[]> {
    const sql = 'SELECT * FROM scheduled_messages WHERE team_id = ? ORDER BY scheduled_for ASC';

    return new Promise((resolve, reject) => {
      this.db.all(sql, [teamId], (err: any, rows: any[]) => {
        if (err) {
          reject(err);
        } else {
          const validRows = rows.filter(isScheduleRow);
          resolve(validRows.map(rowToScheduledMessage));
        }
      });
    });
  }

  async getPendingMessages(): Promise<ScheduledMessage[]> {
    const sql = `
      SELECT * FROM scheduled_messages 
      WHERE sent = FALSE AND scheduled_for <= datetime('now') 
      ORDER BY scheduled_for ASC
    `;

    return new Promise((resolve, reject) => {
      this.db.all(sql, [], (err: any, rows: any[]) => {
        if (err) {
          reject(err);
        } else {
          const validRows = rows.filter(isScheduleRow);
          resolve(validRows.map(rowToScheduledMessage));
        }
      });
    });
  }

  async markAsSent(id: number): Promise<void> {
    const sql = 'UPDATE scheduled_messages SET sent = TRUE, sent_at = CURRENT_TIMESTAMP WHERE id = ?';

    return new Promise((resolve, reject) => {
      this.db.run(sql, [id], (err: any) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  async deleteScheduledMessage(id: number): Promise<void> {
    const sql = 'DELETE FROM scheduled_messages WHERE id = ?';

    return new Promise((resolve, reject) => {
      this.db.run(sql, [id], (err: any) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  async getScheduledMessageById(id: number): Promise<ScheduledMessage | null> {
    const sql = 'SELECT * FROM scheduled_messages WHERE id = ?';

    return new Promise((resolve, reject) => {
      this.db.get(sql, [id], (err: any, row: any) => {
        if (err) {
          reject(err);
        } else if (row && isScheduleRow(row)) {
          resolve(rowToScheduledMessage(row));
        } else {
          resolve(null);
        }
      });
    });
  }
}

export const scheduleModel = new ScheduleModel(); 