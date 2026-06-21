import { Notification, INotification, NotificationStatus, NotificationType } from '../models/Notification';

export class NotificationRepository {
  async create(data: Partial<INotification>): Promise<INotification> {
    const notification = new Notification(data);
    return await notification.save();
  }

  async findById(id: string): Promise<INotification | null> {
    return await Notification.findById(id);
  }

  async findAll(filter: {
    recipientId?: string;
    type?: NotificationType;
    status?: NotificationStatus;
    read?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ data: INotification[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 10, ...queryFilters } = filter;

    const query: any = {};
    if (queryFilters.recipientId) query.recipientId = queryFilters.recipientId;
    if (queryFilters.type) query.type = queryFilters.type;
    if (queryFilters.status) query.status = queryFilters.status;
    if (queryFilters.read !== undefined) query.read = queryFilters.read;

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      Notification.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Notification.countDocuments(query),
    ]);

    return { data, total, page, limit };
  }

  async update(id: string, data: Partial<INotification>): Promise<INotification | null> {
    return await Notification.findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true });
  }

  async delete(id: string): Promise<INotification | null> {
    return await Notification.findByIdAndDelete(id);
  }
}
