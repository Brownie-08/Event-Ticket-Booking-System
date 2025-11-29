import { initializeEvent, getEventDetails } from '../services/eventService.js';
import { bookTicket, cancelBooking } from '../services/bookingService.js';
import { getPool } from '../../config/db.js';

export const initialize = (req, res) => {
  const { totalTickets } = req.body;
  if (typeof totalTickets !== 'number' || totalTickets <= 0) {
    return res.status(400).json({ message: 'Invalid number of tickets' });
  }
  initializeEvent(totalTickets);
  res.status(200).json({ message: 'Event initialized successfully' });
};

export const book = async (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ message: 'User ID is required' });
  }
  try {
    const result = await bookTicket(userId);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const cancel = async (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ message: 'User ID is required' });
  }
  try {
    const result = await cancelBooking(userId);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const status = async (req, res) => {
  const eventDetails = getEventDetails();
  if (!eventDetails) {
    return res.status(404).json({ message: 'Event not initialized' });
  }
  
  let bookedUsers = [];
  try {
    const pool = getPool();
    const { rows } = await pool.query('SELECT userId FROM bookings WHERE eventId = $1 AND status = $2', ['event1', 'booked']);
    bookedUsers = rows.map(row => row.userid);
  } catch (error) {
    // If DB is not available, use in-memory data
    bookedUsers = Array.from(eventDetails.bookedUsers);
  }

  res.status(200).json({
    availableTickets: eventDetails.availableTickets,
    waitingListCount: eventDetails.waitingList.length,
    bookedUsers,
  });
};
