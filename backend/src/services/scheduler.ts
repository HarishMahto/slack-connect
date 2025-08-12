import cron from 'node-cron';
import { scheduleModel, ScheduledMessage } from '../models/scheduleModel';
import { slackService } from './slackService';

class SchedulerService {
  private cronJob: cron.ScheduledTask;

  constructor() {
    // Run every minute to check for scheduled messages
    this.cronJob = cron.schedule('* * * * *', () => {
      this.processScheduledMessages();
    });
  }

  async processScheduledMessages(): Promise<void> {
    try {
      const pendingMessages = await scheduleModel.getPendingMessages();

      for (const message of pendingMessages) {
        try {
          const result = await slackService.sendMessage(
            message.teamId,
            message.channelId,
            message.message
          );

          if (result.ok) {
            await scheduleModel.markAsSent(message.id!);
            console.log(`Scheduled message sent successfully: ${message.id}`);
          } else {
            console.error(`Failed to send scheduled message ${message.id}:`, result.error);
          }
        } catch (error) {
          console.error(`Error processing scheduled message ${message.id}:`, error);
        }
      }
    } catch (error) {
      console.error('Error in scheduler:', error);
    }
  }

  start(): void {
    this.cronJob.start();
    console.log('Scheduler service started');
  }

  stop(): void {
    this.cronJob.stop();
    console.log('Scheduler service stopped');
  }

  async getUpcomingMessages(teamId: string): Promise<ScheduledMessage[]> {
    return await scheduleModel.getScheduledMessages(teamId);
  }

  async cancelMessage(messageId: number): Promise<void> {
    await scheduleModel.deleteScheduledMessage(messageId);
  }
}

export const schedulerService = new SchedulerService(); 