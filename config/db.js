import pg from 'pg';

let poolInstance;

export const getPool = () => {
  if (!poolInstance) {
    const { Pool } = pg;
    poolInstance = new Pool({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });
  }
  return poolInstance;
};
