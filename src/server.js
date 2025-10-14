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

// Mount routes
app.use('/', require('./routes/blogs'));
app.use('/', require('./routes/auth'));

app.use((req, res) => res.status(404).send('Page not found'));
app.listen(PORT, () => console.log(`Running at http://localhost:${PORT}`));
