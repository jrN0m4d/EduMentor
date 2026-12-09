const { Pool } = require('pg');

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false,
      },
    })
  : new Pool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || process.env.POSTGRES_USER || 'postgres',
      password: process.env.DB_PASSWORD || process.env.POSTGRES_PASSWORD || 'postgres',
      database: process.env.DB_NAME || process.env.POSTGRES_DB || 'edumentor_db',
      port: process.env.DB_PORT || 5432,
    });

pool.on('connect', () => {
  console.log('Base de datos conectada correctamente (PostgreSQL)');
});

module.exports = {
  query: (text, params) => pool.query(text, params),
};