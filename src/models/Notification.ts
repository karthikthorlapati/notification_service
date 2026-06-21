import mongoose, { Schema, Document } from 'mongoose';

export type NotificationType = 'email' | 'sms' | 'push';
export type NotificationStatus = 'pending' | 'sent' | 'failed';

export interface INotification extends Document {
  recipientId: string;
  type: NotificationType;
  content: string;
  status: NotificationStatus;
  read: boolean;
  metadata?: Record<string, any>;
  errorMessage?: string;
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema: Schema = new Schema(
  {
    recipientId: { type: String, required: true, index: true },
    type: {
      type: String,
      required: true,
      enum: ['email', 'sms', 'push'],
    },
    content: { type: String, required: true },
    status: {
      type: String,
      required: true,
      enum: ['pending', 'sent', 'failed'],
      default: 'pending',
    },
    read: { type: Boolean, required: true, default: false },
    metadata: { type: Schema.Types.Mixed },
    errorMessage: { type: String },
    sentAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

export const Notification = mongoose.model<INotification>('Notification', NotificationSchema);
