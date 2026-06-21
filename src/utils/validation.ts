import { NotificationType, NotificationStatus } from '../models/Notification';

export interface CreateNotificationInput {
  recipientId: string;
  type: NotificationType;
  content: string;
  metadata?: Record<string, any>;
}

export function validateCreateNotification(body: any): string[] {
  const errors: string[] = [];

  if (!body) {
    errors.push('Request body is empty');
    return errors;
  }

  const { recipientId, type, content, metadata } = body;

  if (recipientId === undefined || recipientId === null || typeof recipientId !== 'string' || recipientId.trim() === '') {
    errors.push('recipientId is required and must be a non-empty string');
  }

  const validTypes: NotificationType[] = ['email', 'sms', 'push'];
  if (type === undefined || type === null || !validTypes.includes(type)) {
    errors.push(`type is required and must be one of: ${validTypes.join(', ')}`);
  }

  if (content === undefined || content === null || typeof content !== 'string' || content.trim() === '') {
    errors.push('content is required and must be a non-empty string');
  }

  if (metadata !== undefined && (typeof metadata !== 'object' || metadata === null || Array.isArray(metadata))) {
    errors.push('metadata must be a key-value object');
  }

  return errors;
}

export function validateUpdateStatus(body: any): string[] {
  const errors: string[] = [];

  if (!body) {
    errors.push('Request body is empty');
    return errors;
  }

  const { status } = body;
  const validStatuses: NotificationStatus[] = ['pending', 'sent', 'failed'];

  if (status === undefined || status === null || !validStatuses.includes(status)) {
    errors.push(`status is required and must be one of: ${validStatuses.join(', ')}`);
  }

  return errors;
}
