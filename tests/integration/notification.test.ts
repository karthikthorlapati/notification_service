import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app';
import { Notification } from '../../src/models/Notification';

describe('Notification API Integration Tests', () => {
  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/notification-db-test';

  beforeAll(async () => {
    // Connect to the test database
    await mongoose.connect(MONGODB_URI);
  });

  afterAll(async () => {
    // Cleanup and disconnect
    if (mongoose.connection.db) {
      await mongoose.connection.db.dropDatabase();
    }
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Notification.deleteMany({});
  });

  describe('POST /api/notifications', () => {
    it('should create a notification successfully', async () => {
      const payload = {
        recipientId: 'user_456',
        type: 'sms',
        content: 'Your verification code is 123456',
        metadata: { campaign: 'signup' },
      };

      const res = await request(app)
        .post('/api/notifications')
        .send(payload)
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.recipientId).toBe(payload.recipientId);
      expect(res.body.data.type).toBe(payload.type);
      expect(res.body.data.content).toBe(payload.content);
      expect(res.body.data.status).toBeDefined();
      expect(res.body.data._id).toBeDefined();
    });

    it('should return 400 if validation fails', async () => {
      const res = await request(app)
        .post('/api/notifications')
        .send({ recipientId: 'user_456' }) // Missing type and content
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toContain('type is required');
      expect(res.body.error.message).toContain('content is required');
    });
  });

  describe('GET /api/notifications', () => {
    it('should retrieve list of notifications', async () => {
      await Notification.create([
        { recipientId: 'user_1', type: 'email', content: 'C1' },
        { recipientId: 'user_2', type: 'sms', content: 'C2' },
      ]);

      const res = await request(app)
        .get('/api/notifications')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.total).toBe(2);
      expect(res.body.data.length).toBe(2);
    });

    it('should retrieve list of notifications filtered by recipientId', async () => {
      await Notification.create([
        { recipientId: 'user_1', type: 'email', content: 'C1' },
        { recipientId: 'user_2', type: 'sms', content: 'C2' },
      ]);

      const res = await request(app)
        .get('/api/notifications?recipientId=user_1')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.total).toBe(1);
      expect(res.body.data[0].recipientId).toBe('user_1');
    });
  });

  describe('GET /api/notifications/:id', () => {
    it('should retrieve a specific notification', async () => {
      const notif = await Notification.create({
        recipientId: 'user_1',
        type: 'email',
        content: 'hello',
      });

      const res = await request(app)
        .get(`/api/notifications/${notif._id}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data._id).toBe(notif._id.toString());
    });

    it('should return 404 if notification is not found', async () => {
      const randomId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/notifications/${randomId}`)
        .expect(404);

      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toBe('Notification not found');
    });
  });

  describe('PATCH /api/notifications/:id/read', () => {
    it('should mark the notification as read', async () => {
      const notif = await Notification.create({
        recipientId: 'user_1',
        type: 'email',
        content: 'hello',
        read: false,
      });

      const res = await request(app)
        .patch(`/api/notifications/${notif._id}/read`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.read).toBe(true);
    });
  });

  describe('PATCH /api/notifications/:id/status', () => {
    it('should update the notification status', async () => {
      const notif = await Notification.create({
        recipientId: 'user_1',
        type: 'email',
        content: 'hello',
        status: 'pending',
      });

      const res = await request(app)
        .patch(`/api/notifications/${notif._id}/status`)
        .send({ status: 'sent' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('sent');
      expect(res.body.data.sentAt).toBeDefined();
    });

    it('should return 400 for invalid status', async () => {
      const notif = await Notification.create({
        recipientId: 'user_1',
        type: 'email',
        content: 'hello',
      });

      const res = await request(app)
        .patch(`/api/notifications/${notif._id}/status`)
        .send({ status: 'invalid_status' })
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toContain('status is required and must be one of');
    });
  });

  describe('DELETE /api/notifications/:id', () => {
    it('should delete a notification', async () => {
      const notif = await Notification.create({
        recipientId: 'user_1',
        type: 'email',
        content: 'hello',
      });

      const res = await request(app)
        .delete(`/api/notifications/${notif._id}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Notification deleted successfully');

      const found = await Notification.findById(notif._id);
      expect(found).toBeNull();
    });
  });
});
