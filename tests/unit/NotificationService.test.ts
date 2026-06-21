import { NotificationService } from '../../src/services/NotificationService';
import { NotificationRepository } from '../../src/repositories/NotificationRepository';
import { INotification } from '../../src/models/Notification';

describe('NotificationService Unit Tests', () => {
  let service: NotificationService;
  let mockRepository: jest.Mocked<NotificationRepository>;

  beforeEach(() => {
    mockRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    } as unknown as jest.Mocked<NotificationRepository>;

    service = new NotificationService(mockRepository);
  });

  describe('createNotification', () => {
    it('should create a notification and run delivery simulation updating status', async () => {
      const mockInput = {
        recipientId: 'user123',
        type: 'email' as const,
        content: 'Welcome email',
        metadata: { subject: 'Welcome!' },
      };

      const mockPendingNotification = {
        _id: 'notif_123',
        ...mockInput,
        status: 'pending',
        read: false,
      } as unknown as INotification;

      mockRepository.create.mockResolvedValue(mockPendingNotification);
      mockRepository.update.mockResolvedValue({
        ...mockPendingNotification,
        status: 'sent',
        sentAt: new Date(),
      } as unknown as INotification);

      const result = await service.createNotification(mockInput);

      expect(mockRepository.create).toHaveBeenCalledWith({
        ...mockInput,
        status: 'pending',
        read: false,
      });
      expect(mockRepository.update).toHaveBeenCalled();
      expect(result).toBeDefined();
    });
  });

  describe('getNotificationById', () => {
    it('should query and return a notification from repository', async () => {
      const mockNotif = {
        _id: 'notif_123',
        recipientId: 'user_xyz',
        type: 'push',
        content: 'Hi',
      } as unknown as INotification;

      mockRepository.findById.mockResolvedValue(mockNotif);

      const result = await service.getNotificationById('notif_123');

      expect(mockRepository.findById).toHaveBeenCalledWith('notif_123');
      expect(result).toEqual(mockNotif);
    });
  });

  describe('markAsRead', () => {
    it('should set read property to true via repository update', async () => {
      const mockUpdated = {
        _id: 'notif_123',
        read: true,
      } as unknown as INotification;

      mockRepository.update.mockResolvedValue(mockUpdated);

      const result = await service.markAsRead('notif_123');

      expect(mockRepository.update).toHaveBeenCalledWith('notif_123', { read: true });
      expect(result?.read).toBe(true);
    });
  });

  describe('updateStatus', () => {
    it('should update the status to sent and record sentAt date', async () => {
      const mockUpdated = {
        _id: 'notif_123',
        status: 'sent',
        sentAt: new Date(),
      } as unknown as INotification;

      mockRepository.update.mockResolvedValue(mockUpdated);

      const result = await service.updateStatus('notif_123', 'sent');

      expect(mockRepository.update).toHaveBeenCalledWith('notif_123', expect.objectContaining({
        status: 'sent',
        sentAt: expect.any(Date),
      }));
      expect(result?.status).toBe('sent');
    });

    it('should update the status to failed and record errorMessage', async () => {
      const mockUpdated = {
        _id: 'notif_123',
        status: 'failed',
        errorMessage: 'Invalid phone number format',
      } as unknown as INotification;

      mockRepository.update.mockResolvedValue(mockUpdated);

      const result = await service.updateStatus('notif_123', 'failed', 'Invalid phone number format');

      expect(mockRepository.update).toHaveBeenCalledWith('notif_123', {
        status: 'failed',
        errorMessage: 'Invalid phone number format',
      });
      expect(result?.status).toBe('failed');
      expect(result?.errorMessage).toBe('Invalid phone number format');
    });
  });

  describe('deleteNotification', () => {
    it('should delete a notification and return true if deletion succeeds', async () => {
      const mockDeleted = {
        _id: 'notif_123',
      } as unknown as INotification;

      mockRepository.delete.mockResolvedValue(mockDeleted);

      const result = await service.deleteNotification('notif_123');

      expect(mockRepository.delete).toHaveBeenCalledWith('notif_123');
      expect(result).toBe(true);
    });

    it('should return false if deletion fails / not found', async () => {
      mockRepository.delete.mockResolvedValue(null);

      const result = await service.deleteNotification('notif_not_exist');

      expect(mockRepository.delete).toHaveBeenCalledWith('notif_not_exist');
      expect(result).toBe(false);
    });
  });
});
