import { Request, Response, NextFunction } from 'express';
import { NotificationService } from '../services/NotificationService';
import { validateCreateNotification, validateUpdateStatus } from '../utils/validation';
import { AppError } from '../middlewares/errorHandler';
import { NotificationType, NotificationStatus } from '../models/Notification';

export class NotificationController {
  private service: NotificationService;

  constructor(service: NotificationService) {
    this.service = service;
  }

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validationErrors = validateCreateNotification(req.body);
      if (validationErrors.length > 0) {
        throw new AppError(validationErrors.join('; '), 400);
      }

      const notification = await this.service.createNotification(req.body);
      res.status(201).json({
        success: true,
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const notification = await this.service.getNotificationById(id);

      if (!notification) {
        throw new AppError('Notification not found', 404);
      }

      res.status(200).json({
        success: true,
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  };

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { recipientId, type, status, read, page, limit } = req.query;

      const filter: {
        recipientId?: string;
        type?: NotificationType;
        status?: NotificationStatus;
        read?: boolean;
        page?: number;
        limit?: number;
      } = {};

      if (recipientId) filter.recipientId = String(recipientId);
      if (type) filter.type = type as NotificationType;
      if (status) filter.status = status as NotificationStatus;
      if (read !== undefined) filter.read = read === 'true';
      if (page) filter.page = parseInt(String(page), 10);
      if (limit) filter.limit = parseInt(String(limit), 10);

      const result = await this.service.getAllNotifications(filter);
      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  markAsRead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const notification = await this.service.markAsRead(id);

      if (!notification) {
        throw new AppError('Notification not found', 404);
      }

      res.status(200).json({
        success: true,
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  };

  updateStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const validationErrors = validateUpdateStatus(req.body);
      if (validationErrors.length > 0) {
        throw new AppError(validationErrors.join('; '), 400);
      }

      const { status, errorMessage } = req.body;
      const notification = await this.service.updateStatus(id, status, errorMessage);

      if (!notification) {
        throw new AppError('Notification not found', 404);
      }

      res.status(200).json({
        success: true,
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const success = await this.service.deleteNotification(id);

      if (!success) {
        throw new AppError('Notification not found', 404);
      }

      res.status(200).json({
        success: true,
        message: 'Notification deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };
}
