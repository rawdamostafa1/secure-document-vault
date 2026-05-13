require('dotenv').config();

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const session = require('express-session');
const passport = require('./config/passport');

const { connectDB, sequelize } = require('./config/database');
require('./models/index');

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.JWT_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, httpOnly: true }
}));

app.use(passport.initialize());
app.use(passport.session());

app.get('/', (req, res) =>
  res.json({ message: '🔐 Secure Document Vault API is running' })
);

app.use('/api/auth', require('./routes/auth'));
app.use('/api/documents', require('./routes/documents'));
app.use('/api/admin', require('./routes/admin'));

const sslOptions = {
  key: fs.readFileSync(path.join(__dirname, 'cert.key')),
  cert: fs.readFileSync(path.join(__dirname, 'cert.crt'))
};

const startServer = async () => {
  try {
    await connectDB();
    await sequelize.sync({ alter: true });
    console.log('✅ Database synced');

    http.createServer(app).listen(5001, () =>
      console.log('🌐 HTTP  running on http://localhost:5001')
    );

    https.createServer(sslOptions, app).listen(5000, () =>
      console.log('🔒 HTTPS running on https://localhost:5000')
    );

  } catch (err) {
    console.error('❌ Server failed to start:', err);
  }
};

startServer();