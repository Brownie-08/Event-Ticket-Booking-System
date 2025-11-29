import { jest } from '@jest/globals';
import { bookTicket, cancelBooking } from '../../src/services/bookingService.js';
import { initializeEvent, getEventDetails } from '../../src/services/eventService.js';
import { getPool } from '../../config/db.js';

const mockQuery = jest.fn().mockResolvedValue({ rows: [], rowCount: 0 });

// Mock getPool to return a mock pool
jest.mock('../../config/db.js', () => ({
  getPool: jest.fn(() => ({
    query: mockQuery,
  })),
}));

describe('Booking Service', () => {
  beforeEach(() => {
    initializeEvent(1); // Start with 1 ticket
    mockQuery.mockClear();
  });

  it('should book a ticket successfully when tickets are available', async () => {
    const userId = 'user1';
    const result = await bookTicket(userId);
    
    expect(result.success).toBe(true);
    const eventDetails = getEventDetails();
    expect(eventDetails.bookedUsers.has(userId)).toBe(true);
    expect(eventDetails.availableTickets).toBe(0);
  });

  it('should add a user to the waiting list when no tickets are available', async () => {
    const userId1 = 'user1';
    const userId2 = 'user2';
    
    await bookTicket(userId1);
    
    // This booking should go to the waiting list
    const result = await bookTicket(userId2);

    expect(result.success).toBe(false);
    expect(result.waitingList).toBe(true);
    const eventDetails = getEventDetails();
    expect(eventDetails.waitingList).toContain(userId2);
    expect(eventDetails.availableTickets).toBe(0);
  });

  it('should cancel a booking successfully', async () => {
    const userId = 'user1';
    await bookTicket(userId); // First, book a ticket
    const result = await cancelBooking(userId); // Then, cancel it

    expect(result.success).toBe(true);
    const eventDetails = getEventDetails();
    expect(eventDetails.bookedUsers.has(userId)).toBe(false);
    expect(eventDetails.availableTickets).toBe(1);
  });

  it('should auto-reassign a ticket to a user from the waiting list upon cancellation', async () => {
    const userId1 = 'user1';
    const userId2 = 'user2'; // This user will be on the waiting list

    await bookTicket(userId1);
    await bookTicket(userId2);

    // Cancel user1's booking, which should trigger reassignment to user2
    await cancelBooking(userId1);

    const eventDetails = getEventDetails();
    expect(eventDetails.bookedUsers.has(userId2)).toBe(true);
    expect(eventDetails.bookedUsers.has(userId1)).toBe(false);
    expect(eventDetails.waitingList.length).toBe(0);
    expect(eventDetails.availableTickets).toBe(0);
  });
});