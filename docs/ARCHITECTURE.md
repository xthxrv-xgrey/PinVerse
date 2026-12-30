# PinVerse Architecture

## 1. System: what talks to what

```mermaid
flowchart LR
  U[Browser] --> FE[React client<br/>Vercel, pinverse.in]
  FE -->|direct HTTPS| API[Express API<br/>Render, api.pinverse.in]
  API --> DB[(MongoDB Atlas<br/>+ Vector Search)]
  API --> RD[(Redis<br/>Rate Limiting)]
  API --> CL[Cloudinary<br/>Media]
  API --> AI[Gemini<br/>Embeddings, Titles, Moderation]
  API --> G[Google OAuth]
```

## 2. Database

```mermaid
erDiagram
  USER ||--o{ SESSION : "has"
  USER ||--o{ PIN : "creates"
  USER ||--o{ BOARD : "owns"
  BOARD ||--o{ BOARD_PIN : "contains"
  PIN ||--o{ BOARD_PIN : "saved in"
  USER ||--o{ LIKE : "likes"
  PIN ||--o{ LIKE : "receives"
  USER ||--o{ PIN_VIEW : "views"
  PIN ||--o{ PIN_VIEW : "viewed by"
  USER ||--o{ COMMENT : "writes"
  PIN ||--o{ COMMENT : "has"
  USER ||--o{ NOTIFICATION : "receives"
  PIN ||--o{ NOTIFICATION : "triggers"
  USER ||--o{ FOLLOW : "follows"

  USER {
    string email
    string name
    string username
    string bio
    string googleId
    string avatar
    string avatarPublicId
  }
  SESSION {
    ObjectId userId
    string refreshTokenHash
    string previousRefreshTokenHash
    date previousTokenExpiresAt
    date expiresAt
  }
  PIN {
    ObjectId userId
    string title
    string imageUrl
    string publicId
    number width
    number height
    array embedding
    string embeddingStatus
    number embeddingAttempts
  }
  BOARD {
    ObjectId userId
    string name
    string description
    boolean isPrivate
    number pinCount
  }
  BOARD_PIN {
    ObjectId boardId
    ObjectId pinId
    ObjectId userId
  }
  LIKE {
    ObjectId userId
    ObjectId pinId
  }
  PIN_VIEW {
    ObjectId userId
    ObjectId pinId
    date viewedAt
  }
  COMMENT {
    ObjectId userId
    ObjectId pinId
    string text
  }
  NOTIFICATION {
    ObjectId recipientId
    ObjectId actorId
    ObjectId pinId
    string type
    ObjectId commentId
    date readAt
    date createdAt
  }
  FOLLOW {
    ObjectId followerId
    ObjectId followingId
  }
```

## 3. Flows

### Upload a pin

```mermaid
sequenceDiagram
  participant C as Client
  participant A as API
  participant G as Gemini
  participant CL as Cloudinary
  participant DB as MongoDB
  C->>A: POST /api/v1/pins (image + optional title)
  A->>G: assertImageAllowed (fail-closed)
  alt blocked or error
    A-->>C: 422 rejected
  else allowed
    A->>CL: uploadImage
    A->>DB: PinModel.create (embeddingStatus=pending)
    A-->>C: 201 new pin (without publicId)
    A--)G: async indexPin -> embedPin
    A--)DB: setEmbedding (ready) or setEmbeddingFailed (failed)
  end
```

### Search (text or image)

```mermaid
sequenceDiagram
  participant C as Client
  participant A as API
  participant G as Gemini
  participant DB as MongoDB
  C->>A: GET /pins/search?q=... or POST /pins/search/image
  A->>G: embedQuery / embedSearchImage
  A->>DB: $vectorSearch (index: pin_vector)
  DB-->>A: closest pins (excluding embedding & publicId)
  A-->>C: 200 results
```

## 4. Code layout (backend)

`router -> middlewares (auth / optionalAuth / rateLimit / upload) -> controller -> service -> DAO -> model`

- `src/app`: Express app setup (`trust proxy = 3`, CORS, cookie-parser, Passport, routes, error handler)
- `src/config`: Env validation (`env.ts`), MongoDB (`db.ts`), Redis (`redis.ts`), rate limits (`rateLimits.ts`), Cloudinary, Gemini, Pino logger
- `src/core`: `ApiError`, `ApiResponse`, `errorHandler`, middlewares (`auth`, `optionalAuth`, `rateLimit`, `upload`, `checkOrigin`, `httpLogger`), shared services (`moderation`, `embedding`, `storage`, `title`)
- `src/features/auth`: Google OAuth, JWT access/refresh tokens, sessions with concurrent-refresh grace window
- `src/features/user`: Profile, avatar upload, user pins & public boards
- `src/features/pin`: Feed, text/image vector search, similar pins, AI title generation, create/delete pins, startup embedding retry
- `src/features/board`: Boards CRUD, save/remove pin in board (`BoardPin` join collection + atomic `pinCount` transactions)
- `src/features/notification`: Best-effort in-app notifications for likes and comments (30-day TTL, partial unique like index)

## 5. API routes

| Method and path | Auth | Rate limit | Does what |
| --- | --- | --- | --- |
| `GET /health` | Public | None | Health check |
| `GET /api/v1/auth/google` | Public | 300 / 15m (IP) | Initiates Google OAuth |
| `GET /api/v1/auth/google/callback` | Public | 300 / 15m (IP) | Google OAuth callback |
| `POST /api/v1/auth/refresh` | Public (cookie + origin) | 600 / 15m (IP) | Rotates refresh token & issues access token |
| `POST /api/v1/auth/logout` | Private | 20 / 15m (user) | Deletes current session |
| `POST /api/v1/auth/logout-all` | Private | 10 / 15m (user) | Deletes all user sessions |
| `GET /api/v1/auth/me` | Private | 120 / 1m (user) | Fetches current user |
| `PATCH /api/v1/users/me` | Private | 15 / 10m (user) | Updates name, bio, username (moderates changed fields) |
| `PATCH /api/v1/users/me/avatar` | Private | 5 / 15m (user) | Updates avatar (image moderation + Cloudinary) |
| `GET /api/v1/users/search` | Public | 120 / 1m (IP) | Prefix username search (max 10; `name`, `username`, `avatar`) |
| `GET /api/v1/users/:username` | Optional | 120 / 1m (user) or 600 / 1m (IP) | Public user profile with `followerCount`, `followingCount`, `followedByMe`, `followListsPrivate` |
| `GET /api/v1/users/:username/followers` | Optional | 120 / 1m (user) or 600 / 1m (IP) | Paginated followers list (owner only when `followListsPrivate` is true; `403` otherwise) |
| `GET /api/v1/users/:username/following` | Optional | 120 / 1m (user) or 600 / 1m (IP) | Paginated following list (owner only when `followListsPrivate` is true; `403` otherwise) |
| `PUT /api/v1/users/:username/follow` | Private | 60 / 1m (user) | Follow a user (idempotent, no self-follow) |
| `DELETE /api/v1/users/:username/follow` | Private | 60 / 1m (user) | Unfollow a user (idempotent) |
| `GET /api/v1/users/:username/pins` | Public | 600 / 1m (IP) | Paginated user pins |
| `GET /api/v1/users/:username/boards` | Public | 600 / 1m (IP) | User's public boards |
| `GET /api/v1/pins` | Optional | 120 / 1m (user) or 600 / 1m (IP) | Paginated home feed (personalised via Redis + vector search for active users, latest fallback) |
| `GET /api/v1/pins/search` | Public | 150 / 1m (IP) | Vector text search |
| `POST /api/v1/pins/search/image` | Private | 15 / 1m (user) | Vector image search |
| `POST /api/v1/pins/generate-title` | Private | 15 / 1m (user) | AI pin title generation |
| `GET /api/v1/pins/:id/similar` | Public | 300 / 1m (IP) | Vector similar pins |
| `GET /api/v1/pins/:id` | Optional | 120 / 1m (user) or 600 / 1m (IP) | Pin details with author, `likeCount`, and `likedByMe` |
| `POST /api/v1/pins` | Private | 10 / 10m (user) | Create pin (image+title moderation, Cloudinary, async embedding) |
| `DELETE /api/v1/pins/:id` | Private | 30 / 5m (user) | Delete owned pin (DB transaction deletes board saves, likes, views, comments + Cloudinary cleanup) |
| `PUT /api/v1/pins/:id/like` | Private | 60 / 1m (user) | Like a pin (idempotent) |
| `DELETE /api/v1/pins/:id/like` | Private | 60 / 1m (user) | Unlike a pin (idempotent) |
| `POST /api/v1/pins/:id/view` | Private | 120 / 1m (user) | Record a pin view (upsert, 30-day TTL on `viewedAt`) |
| `GET /api/v1/pins/:id/comments` | Public | 300 / 1m (IP) | Paginated comments for a pin |
| `POST /api/v1/pins/:id/comments` | Private | 10 / 5m (user) | Create moderated comment (max 300 chars, fail-closed) |
| `DELETE /api/v1/pins/:id/comments/:commentId` | Private | 30 / 1m (user) | Delete comment (comment author or pin owner) |
| `POST /api/v1/boards` | Private | 20 / 10m (user) | Create board (text moderation) |
| `GET /api/v1/boards/me` | Private | 120 / 1m (user) | Current user's boards |
| `GET /api/v1/boards/:boardId` | Optional | 120 / 1m (user) or 600 / 1m (IP) | Board details (public or owner) |
| `PATCH /api/v1/boards/:boardId` | Private | 30 / 10m (user) | Update board (moderates changed fields) |
| `DELETE /api/v1/boards/:boardId` | Private | 20 / 10m (user) | Delete board and its saved pins |
| `GET /api/v1/boards/:boardId/pins` | Optional | 120 / 1m (user) or 600 / 1m (IP) | Paginated pins in board |
| `PUT /api/v1/boards/:boardId/pins/:pinId` | Private | 60 / 1m (user) | Save pin to board |
| `DELETE /api/v1/boards/:boardId/pins/:pinId` | Private | 60 / 1m (user) | Remove pin from board |
| `GET /api/v1/notifications` | Private | 60 / 1m (user) | Paginated notifications for current user |
| `GET /api/v1/notifications/unread-count` | Private | 60 / 1m (user) | Unread notification count |
| `POST /api/v1/notifications/read-all` | Private | 30 / 1m (user) | Mark all notifications as read |
| `POST /api/v1/notifications/:id/read` | Private | 60 / 1m (user) | Mark a single notification as read (recipient only, idempotent) |

## 6. Decisions

- **Access + refresh tokens with `Session` model**: One session per login, with a 15s grace window (`previousRefreshTokenHash`) so concurrent tab refreshes do not invalidate the session.
- **Redis rate limiting**: Shared fail-fast `redis` client (`disableOfflineQueue: true`) + `rate-limit-redis` with `passOnStoreError: true` so Redis outages never block requests or startup. Limits live in `src/config/rateLimits.ts`.
- **Trust proxy = 3**: The client calls `https://api.pinverse.in` directly (passing through Cloudflare and Render's internal proxy chain), so `trust proxy = 3` prevents `X-Forwarded-For` spoofing while seeing the real client IP.
- **Cloudinary & MongoDB Atlas Vector Search**: Media stored on Cloudinary (`publicId` hidden from API responses); 768-d Gemini embeddings stored on `Pin` documents, with a one-time startup retry for `failed` or stale `pending` pins.
- **Likes, views & comments**: `Like` is unique on `(userId, pinId)` and supports idempotent `PUT`/`DELETE`. `PinView` is unique on `(userId, pinId)` with a 30-day TTL index on `viewedAt`. `Comment` stores plain text (max 300 chars), moderated fail-closed before save, deletable by comment author or pin owner. Deleting a pin removes its `BoardPin`, `Like`, `PinView`, and `Comment` documents in the same MongoDB transaction.
- **Personalised feed**: `GET /api/v1/pins` uses `optionalAuth` with zero Gemini calls. For active users, recent saves (5), likes (3), and views (1) are scored with recency decay (`1 / (1 + ageDays / 7)`); comments do not count. Up to 5 seeds with ready embeddings run `$vectorSearch` in parallel, excluding own and saved pins from recommendations only. Results are interleaved ~7 similar : 3 latest (up to 100 unique IDs) and cached in Redis at `feed:user:<userId>` (`{ feedId, ids }`, TTL 10m refreshed on read). Cursors encode `p:<feedId>:<offset>` so expired or rebuilt lists never reuse old offsets, then continue from the newest pin (`l:<feedId>[:<lastId>]`) skipping cached IDs. Redis or vector failures fall back to the latest feed. Client query keys are scoped by `userId` or `"guest"`.
- **In-app notifications**: Stored in the same MongoDB database (`notifications` collection) with a 30-day TTL on `createdAt`. Created best-effort on like/comment/follow for another user (never self-actions, saves, or views), so notification failures never fail the triggering request. Two distinct partial unique indexes prevent spam duplicates safely online: `{ actorId, pinId, type: 'like' }` (kept unchanged for existing production indexes) and `{ actorId, recipientId, type: 'follow' }`. Follow notifications have `pinId: null`. Unliking or unfollowing deletes the corresponding notification, and deleting a comment or pin deletes its notifications. Client polls unread count every 60s only while logged in and the tab is visible.
- **Follow & username search**: `Follow` is unique on `(followerId, followingId)` with `{ followerId: 1, _id: -1 }` and `{ followingId: 1, _id: -1 }` indexes for cursor pagination and counts. `GET /api/v1/users/:username/followers` and `/following` return only `{ name, username, avatar, followedByMe }` (batched `$in` lookup, never exposing emails, `googleId`, or user IDs). When `user.followListsPrivate` is `true`, only the owner can read those lists (`403` for followers, strangers, and guests); missing field defaults to public (`false`). Counts stay public. `GET /api/v1/users/search?q=` escapes regex input, matches `^q` against the unique `username` index, caps at 10 results (`name`, `username`, `avatar`), and is registered before `/:username`. `"search"` is a reserved username.
