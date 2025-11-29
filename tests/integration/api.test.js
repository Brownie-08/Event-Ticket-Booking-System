import request from 'supertest';
import app from '../../src/app.js';
import { getPool } from '../../config/db.js';
import { jest } from '@jest/globals';

// Mock the pool.query function
const mockQuery = jest.fn().mockResolvedValue({ rows: [], rowCount: 0 });

// Mock the getPool function to return a mock pool object
jest.mock('../../config/db.js', () => ({
  getPool: jest.fn(() => ({
    query: mockQuery,
    end: jest.fn(),
  })),
}));


describe('API Endpoints', () => {
  beforeEach(async () => {
    mockQuery.mockClear(); // Clear mock calls before each test
  });

  it('POST /initialize - should initialize the event', async () => {
    const response = await request(app)
      .post('/initialize')
      .send({ totalTickets: 50 });
    
    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Event initialized successfully');
  });

  it('POST /book - should book a ticket', async () => {
    const response = await request(app)
      .post('/book')
      .send({ userId: 'user1' });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('POST /cancel - should cancel a booking', async () => {
    // First, book a ticket
    await request(app).post('/book').send({ userId: 'user1' });
    
    // Then, cancel it
    const response = await request(app)
      .post('/cancel')
      .send({ userId: 'user1' });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('GET /status/:eventId - should return event status', async () => {
    const response = await request(app).get('/status/event1');

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('availableTickets');
    expect(response.body).toHaveProperty('waitingListCount');
    expect(response.body).toHaveProperty('bookedUsers');
  });

  it('should handle concurrent booking requests correctly (race condition)', async () => {
    // Initialize with 1 ticket
    await request(app).post('/initialize').send({ totalTickets: 1 });
    
    const bookingPromises = [
      request(app).post('/book').send({ userId: 'race_user1' }),
      request(app).post('/book').send({ userId: 'race_user2' })
    ];

    const responses = await Promise.all(bookingPromises);
    
    const successfulBookings = responses.filter(res => res.status === 200 && res.body.success).length;
    
    expect(successfulBookings).toBe(1);
  });
});