import { NotificationRepository } from '../repositories/NotificationRepository';
import { INotification, NotificationStatus, NotificationType } from '../models/Notification';

export class NotificationService {
  private repository: NotificationRepository;

  constructor(repository: NotificationRepository) {
    this.repository = repository;
  }

  async createNotification(data: {
    recipientId: string;
    type: NotificationType;
    content: string;
    metadata?: Record<string, any>;
  }): Promise<INotification> {
    const notification = await this.repository.create({
      ...data,
      status: 'pending',
      read: false,
    });

    // Simulate notification delivery
    await this.sendNotification(notification);

    return notification;
  }

  private async sendNotification(notification: INotification): Promise<void> {
    try {
      // 95% chance of success for mock delivery
      const isSuccess = Math.random() > 0.05;

      if (isSuccess) {
        notification.status = 'sent';
        notification.sentAt = new Date();
      } else {
        notification.status = 'failed';
        notification.errorMessage = 'External provider failure / timeout';
      }

      await this.repository.update((notification._id as any).toString(), {
        status: notification.status,
        sentAt: notification.sentAt,
        errorMessage: notification.errorMessage,
      });
    } catch (err: any) {
      await this.repository.update((notification._id as any).toString(), {
        status: 'failed',
        errorMessage: err.message || 'Unknown sending error',
      });
    }
  }

  async getNotificationById(id: string): Promise<INotification | null> {
    return await this.repository.findById(id);
  }

  async getAllNotifications(filter: {
    recipientId?: string;
    type?: NotificationType;
    status?: NotificationStatus;
    read?: boolean;
    page?: number;
    limit?: number;
  }) {
    return await this.repository.findAll(filter);
  }

  async markAsRead(id: string): Promise<INotification | null> {
    return await this.repository.update(id, { read: true });
  }

  async updateStatus(id: string, status: NotificationStatus, errorMessage?: string): Promise<INotification | null> {
    const updateData: Partial<INotification> = { status };
    if (status === 'sent') {
      updateData.sentAt = new Date();
      updateData.errorMessage = undefined;
    } else if (status === 'failed') {
      updateData.errorMessage = errorMessage || 'Manual status update to failed';
    }
    return await this.repository.update(id, updateData);
  }

  async deleteNotification(id: string): Promise<boolean> {
    const deleted = await this.repository.delete(id);
    return !!deleted;
  }
}
