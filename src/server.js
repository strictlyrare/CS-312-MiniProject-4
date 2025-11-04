const express = require('express');
const path = require('path');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const dotenv = require('dotenv');
const db = require('./db');
const { injectUser } = require('./middleware/auth');

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
const cors = require('cors');

// JSON body parser
app.use(express.json());

// CORS for React dev server
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

// Session setup
app.use(session({
  store: new PgSession({ pool: db.pool, createTableIfMissing: true }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false
}));

// Make user available in templates
app.use(injectUser);

// Mount API routes only (React handles front-end)
app.use('/api/auth', require('./routes/api/auth'));
app.use('/api/blogs', require('./routes/api/blogs'));

app.use((req, res) => res.status(404).send('Page not found'));
app.listen(PORT, () => console.log(`Running at http://localhost:${PORT}`));
