const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');

const { User } = require('../models/index');

// =========================
// Generate JWT
// =========================
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN
    }
  );
};

// =========================
// REGISTER
// =========================
const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({
        message: 'Email already exists'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      username,
      email,
      password: hashedPassword
    });

    res.status(201).json({
      message: 'User registered successfully'
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// =========================
// LOGIN
// =========================
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      where: { email }
    });

    if (!user) {
      return res.status(400).json({
        message: 'Invalid credentials'
      });
    }

    const match = await bcrypt.compare(
      password,
      user.password
    );

    if (!match) {
      return res.status(400).json({
        message: 'Invalid credentials'
      });
    }

    // 2FA enabled
    if (user.twoFactorEnabled) {
      return res.status(200).json({
        message: '2FA required',
        twoFactorRequired: true,
        userId: user.id
      });
    }

    // Normal login
    const token = generateToken(user);

    return res.status(200).json({
      token,
      user
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// =========================
// LOGIN WITH 2FA
// =========================
const loginWith2FA = async (req, res) => {
  try {
    const { userId, token } = req.body;

    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(400).json({
        message: 'User not found'
      });
    }

    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token,
      window: 1
    });

    if (!verified) {
      return res.status(400).json({
        message: 'Invalid 2FA code'
      });
    }

    const jwtToken = generateToken(user);

    res.status(200).json({
      token: jwtToken,
      user
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// =========================
// SETUP 2FA
// =========================
const setup2FA = async (req, res) => {
  try {

    const secret = speakeasy.generateSecret({
      name: `SecureVault:${req.user.email}`
    });

    await req.user.update({
      twoFactorSecret: secret.base32
    });

    const qrCode = await qrcode.toDataURL(
      secret.otpauth_url
    );

    res.json({
      qrCode,
      secret: secret.base32
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// =========================
// VERIFY 2FA
// =========================
const verify2FA = async (req, res) => {
  try {

    const { token } = req.body;

    const verified = speakeasy.totp.verify({
      secret: req.user.twoFactorSecret,
      encoding: 'base32',
      token,
      window: 1
    });

    if (!verified) {
      return res.status(400).json({
        message: 'Invalid code'
      });
    }

    await req.user.update({
      twoFactorEnabled: true
    });

    res.json({
      message: '2FA enabled'
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// =========================
// GET PROFILE
// =========================
const getProfile = async (req, res) => {
  try {

    res.status(200).json({
      user: req.user
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// =========================
// EXPORTS
// =========================
module.exports = {
  register,
  login,
  loginWith2FA,
  setup2FA,
  verify2FA,
  getProfile
};