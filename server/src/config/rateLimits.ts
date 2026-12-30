export const RATE_LIMITS = {
  // High-cost uploads & auth
  createPin: { windowMs: 10 * 60 * 1000, limit: 10, prefix: 'rl:create-pin:' },
  updateAvatar: { windowMs: 15 * 60 * 1000, limit: 5, prefix: 'rl:update-avatar:' },
  authGoogle: { windowMs: 15 * 60 * 1000, limit: 300, prefix: 'rl:auth-google:' },
  authGoogleCallback: { windowMs: 15 * 60 * 1000, limit: 300, prefix: 'rl:auth-google-callback:' },
  authRefresh: { windowMs: 15 * 60 * 1000, limit: 600, prefix: 'rl:auth-refresh:' },
  authLogout: { windowMs: 15 * 60 * 1000, limit: 20, prefix: 'rl:auth-logout:' },
  authLogoutAll: { windowMs: 15 * 60 * 1000, limit: 10, prefix: 'rl:auth-logout-all:' },
  authMe: { windowMs: 60 * 1000, limit: 120, prefix: 'rl:auth-me:' },

  // Other writes
  generateTitle: { windowMs: 60 * 1000, limit: 15, prefix: 'rl:generate-title:' },
  imageSearch: { windowMs: 60 * 1000, limit: 15, prefix: 'rl:image-search:' },
  deletePin: { windowMs: 5 * 60 * 1000, limit: 30, prefix: 'rl:delete-pin:' },
  updateProfile: { windowMs: 10 * 60 * 1000, limit: 15, prefix: 'rl:update-profile:' },
  createBoard: { windowMs: 10 * 60 * 1000, limit: 20, prefix: 'rl:create-board:' },
  updateBoard: { windowMs: 10 * 60 * 1000, limit: 30, prefix: 'rl:update-board:' },
  deleteBoard: { windowMs: 10 * 60 * 1000, limit: 20, prefix: 'rl:delete-board:' },
  savePinInBoard: { windowMs: 60 * 1000, limit: 60, prefix: 'rl:board-save-pin:' },
  deletePinInBoard: { windowMs: 60 * 1000, limit: 60, prefix: 'rl:board-delete-pin:' },
  likePin: { windowMs: 60 * 1000, limit: 60, prefix: 'rl:like-pin:' },
  viewPin: { windowMs: 60 * 1000, limit: 120, prefix: 'rl:view-pin:' },
  createComment: { windowMs: 5 * 60 * 1000, limit: 10, prefix: 'rl:create-comment:' },
  deleteComment: { windowMs: 60 * 1000, limit: 30, prefix: 'rl:delete-comment:' },

  // Public & authenticated reads
  feed: { windowMs: 60 * 1000, userLimit: 120, guestLimit: 600, prefix: 'rl:feed:' },
  searchPins: { windowMs: 60 * 1000, limit: 150, prefix: 'rl:search-pins:' },
  getPin: { windowMs: 60 * 1000, userLimit: 120, guestLimit: 600, prefix: 'rl:get-pin:' },
  similarPins: { windowMs: 60 * 1000, limit: 300, prefix: 'rl:similar-pins:' },
  listComments: { windowMs: 60 * 1000, limit: 300, prefix: 'rl:list-comments:' },
  userProfile: { windowMs: 60 * 1000, limit: 600, prefix: 'rl:user-profile:' },
  userPins: { windowMs: 60 * 1000, limit: 600, prefix: 'rl:user-pins:' },
  userBoards: { windowMs: 60 * 1000, limit: 600, prefix: 'rl:user-boards:' },
  myBoards: { windowMs: 60 * 1000, limit: 120, prefix: 'rl:my-boards:' },
  boardRead: { windowMs: 60 * 1000, userLimit: 120, guestLimit: 600, prefix: 'rl:board-read:' },
  boardPins: { windowMs: 60 * 1000, userLimit: 120, guestLimit: 600, prefix: 'rl:board-pins:' },
} as const;
