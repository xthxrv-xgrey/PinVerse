export interface AuthUser {
  _id: string;
  email: string;
  name: string;
  googleId: string;
  avatar: string;
  bio: string;
  createdAt: string;
  updatedAt: string;
}

export interface RefreshResponse {
  accessToken: string;
}

export interface CurrentUserResponse {
  user: AuthUser;
}
