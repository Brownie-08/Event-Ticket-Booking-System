import 'dotenv/config';
import { getPool } from '../../config/db.js';

const createBookingsTable = async () => {
  const pool = getPool();
  const query = `
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      userId VARCHAR(255) NOT NULL,
      eventId VARCHAR(255) NOT NULL,
      status VARCHAR(50) NOT NULL,
      createdAt TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;
  try {
    await pool.query(query);
    console.log('Bookings table created successfully');
  } catch (error) {
    console.error('Error creating bookings table:', error);
  } finally {
    pool.end();
  }
};

createBookingsTable();
