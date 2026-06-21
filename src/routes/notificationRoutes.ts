import { Router } from 'express';
import { NotificationController } from '../controllers/NotificationController';
import { NotificationService } from '../services/NotificationService';
import { NotificationRepository } from '../repositories/NotificationRepository';

const router = Router();

const repository = new NotificationRepository();
const service = new NotificationService(repository);
const controller = new NotificationController(service);

router.post('/', controller.create);
router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.patch('/:id/read', controller.markAsRead);
router.patch('/:id/status', controller.updateStatus);
router.delete('/:id', controller.delete);

export default router;
