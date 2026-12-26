import type { Profile } from 'passport-google-oauth20';
import type { UserDocument } from '#features/user/models/user.model.js';
import type { SessionDocument } from '#features/auth/models/session.model.js';

declare global {
  namespace Express {
    interface User extends UserDocument {}

    interface Request {
      googleUser?: Profile;
      authSession?: SessionDocument;
    }
  }
}

export {};
