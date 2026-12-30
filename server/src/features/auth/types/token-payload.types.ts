export interface AccessTokenPayload {
  userId: string;
  sessionId: string;
  type: 'access';
}

export interface RefreshTokenPayload {
  userId: string;
  sessionId: string;
  type: 'refresh';
  jti?: string;
}
