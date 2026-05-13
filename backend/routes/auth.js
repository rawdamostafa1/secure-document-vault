const express = require('express');
const router = express.Router();

const passport = require('passport');

const {
  register,
  login,
  setup2FA,
  verify2FA,
  loginWith2FA,
  getProfile
} = require('../controllers/authController');

const { authenticate } = require('../middleware/auth');


// =========================
// Normal Auth
// =========================

router.post('/register', register);

router.post('/login', login);

// 2FA login
router.post('/login/2fa', loginWith2FA);

// Profile (protected)
router.get('/profile', authenticate, getProfile);

// 2FA setup
router.post('/2fa/setup', authenticate, setup2FA);

// 2FA verify
router.post('/2fa/verify', authenticate, verify2FA);


// =========================
// GitHub OAuth
// =========================

router.get(
  '/github',
  passport.authenticate('github', {
    scope: ['user:email']
  })
);

router.get(
  '/github/callback',
  passport.authenticate('github', {
    session: false,
    failureRedirect: '/login'
  }),
  (req, res) => {
    return res.redirect('http://localhost:3000/login');
  }
);


// =========================
// Google OAuth
// =========================

router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email']
  })
);

router.get(
  '/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: '/login'
  }),
  (req, res) => {
    return res.redirect('http://localhost:3000/login');
  }
);

module.exports = router;