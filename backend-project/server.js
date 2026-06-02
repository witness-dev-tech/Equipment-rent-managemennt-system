const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const dotenv = require('dotenv');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);

dotenv.config();

// 1. Validate required environment variables (Updated to safely allow blank values like passwords)
const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'SESSION_SECRET'];
const missing = requiredEnvVars.filter(v => typeof process.env[v] === 'undefined');

if (missing.length > 0) {
  console.error('❌ Missing required environment variables:', missing.join(', '));
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// 2. Create a MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD, // Successfully receives your blank string "" or empty value
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 3. Set up MySQL Session Store
const sessionStore = new MySQLStore({}, pool);

app.use(session({
  key: 'connect.sid',
  secret: process.env.SESSION_SECRET,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production', // true in production over HTTPS
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 // 1 day expiration
  }
}));

// 4. Test the MySQL connection on startup
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log(`✅ Connected to MySQL Database: ${process.env.DB_NAME}`);
    connection.release(); // Always release the connection back to the pool
  } catch (err) {
    console.error('❌ Could not connect to MySQL:', err.message);
    process.exit(1);
  }
})();

// 5. Attach the DB pool to the req object
app.use((req, res, next) => {
  req.db = pool;
  next();
});

// Routes
app.use('/api/clients', require('./routes/clients'));
app.use('/api/equipment', require('./routes/equipment'));
app.use('/api/rentals', require('./routes/rentals'));
app.use('/api/users', require('./routes/users'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  const status = err.status || 500;
  const message = process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message;
  res.status(status).json({ error: true, message });
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));