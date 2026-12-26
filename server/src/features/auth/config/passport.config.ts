import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';

import env from '#config/env.js';

passport.use(
  new GoogleStrategy(
    {
      clientID: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      callbackURL: env.GOOGLE_CALLBACK_URL,
    },
    (_accessToken, _refreshToken, profile, done) => {
      try {
        done(null, profile as unknown as Express.User);
      } catch (error) {
        done(error as Error);
      }
    }
  )
);

export default passport;
