import { getEventDetails, addToWaitingList, getNextInWaitingList } from './eventService.js';
import { Mutex } from '../utils/Mutex.js';
import { getPool } from '../../config/db.js';

const mutex = new Mutex();
const eventId = 'event1';

export const bookTicket = async (userId) => {
  return await mutex.withLock(async () => {
    const event = getEventDetails();
    if (!event) {
      throw new Error('Event not initialized');
    }
    if (event.availableTickets > 0) {
      event.availableTickets--;
      event.bookedUsers.add(userId);
      try {
        const pool = getPool();
        await pool.query('INSERT INTO bookings (userId, eventId, status) VALUES ($1, $2, $3)', [userId, eventId, 'booked']);
      } catch (error) {
        // Continue without database if not available
        console.warn('Database not available, using in-memory only');
      }
      return { success: true };
    } else {
      addToWaitingList(userId);
      return { success: false, waitingList: true };
    }
  });
};

export const cancelBooking = async (userId) => {
  return await mutex.withLock(async () => {
    const event = getEventDetails();
    if (!event) {
      throw new Error('Event not initialized');
    }
    if (event.bookedUsers.has(userId)) {
      event.bookedUsers.delete(userId);
      try {
        const pool = getPool();
        await pool.query('UPDATE bookings SET status = $1 WHERE userId = $2 AND eventId = $3', ['cancelled', userId, eventId]);
      } catch (error) {
        console.warn('Database not available, using in-memory only');
      }
      
      const nextUser = getNextInWaitingList();
      if (nextUser) {
        event.bookedUsers.add(nextUser);
        try {
          const pool = getPool();
          await pool.query('INSERT INTO bookings (userId, eventId, status) VALUES ($1, $2, $3)', [nextUser, eventId, 'booked']);
        } catch (error) {
          console.warn('Database not available, using in-memory only');
        }
      } else {
        event.availableTickets++;
      }
      return { success: true };
    }
    return { success: false };
  });
};
