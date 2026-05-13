// config/passport.js

const passport = require('passport');

const GitHubStrategy = require('passport-github2').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;

const { User } = require('../models/index');


// ==============================
// GitHub OAuth
// ==============================

passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: 'http://localhost:5000/api/auth/github/callback'
    },

    async (accessToken, refreshToken, profile, done) => {
      try {

        let user = await User.findOne({
          where: {
            oauthId: profile.id,
            oauthProvider: 'github'
          }
        });

        if (!user) {
          user = await User.create({
            username: profile.username,
            email:
              profile.emails?.[0]?.value ||
              `${profile.username}@github.com`,
            oauthProvider: 'github',
            oauthId: profile.id,
            password: null
          });
        }

        // 🔥 تعديل مهم للـ 2FA
        return done(null, {
          user,
          require2FA: true
        });

      } catch (error) {
        return done(error, null);
      }
    }
  )
);


// ==============================
// Google OAuth
// ==============================

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: 'http://localhost:5000/api/auth/google/callback'
    },

    async (accessToken, refreshToken, profile, done) => {

      try {

        let user = await User.findOne({
          where: {
            oauthId: profile.id,
            oauthProvider: 'google'
          }
        });

        if (!user) {
          user = await User.create({
            username: profile.displayName,
            email: profile.emails[0].value,
            oauthProvider: 'google',
            oauthId: profile.id,
            password: null
          });
        }

        // 🔥 تعديل مهم للـ 2FA
        return done(null, {
          user,
          require2FA: true
        });

      } catch (error) {
        return done(error, null);
      }
    }
  )
);


// ==============================
// Session Serialize
// ==============================

passport.serializeUser((data, done) => {
  done(null, data);
});

passport.deserializeUser((data, done) => {
  done(null, data);
});

module.exports = passport;