import axiosInstance from "./axiosInstance";

export const skillsService = {
  getMySkills:  ()      => axiosInstance.get("/skills/me").then(r => r.data),
  addSkill:     (data)  => axiosInstance.post("/skills", data).then(r => r.data),
  updateSkill:  (id, d) => axiosInstance.put(`/skills/${id}`, d).then(r => r.data),
  deleteSkill:  (id)    => axiosInstance.delete(`/skills/${id}`),
  // Content-Type is intentionally left undefined here (not "multipart/form-data")
  // so axios lets the browser generate the header itself, including the required
  // boundary. A hardcoded string with no boundary breaks Spring's multipart parser
  // and was the cause of the 500 on this endpoint.
  uploadSkillImage: (skillId, formData) =>
      axiosInstance.post(`/skills/${skillId}/image`, formData, {
        headers: { "Content-Type": undefined },
      }).then(r => r.data),
};

export const tradesService = {
  getMyTrades:       ()    => axiosInstance.get("/trades/my").then(r => r.data),
  getSentTrades:     ()    => axiosInstance.get("/trades/sent").then(r => r.data),
  getReceivedTrades: ()    => axiosInstance.get("/trades/received").then(r => r.data),
  sendTrade:         (d)   => axiosInstance.post("/trades", d).then(r => r.data),
  acceptTrade:       (id)  => axiosInstance.put(`/trades/${id}/accept`).then(r => r.data),
  rejectTrade:       (id)  => axiosInstance.put(`/trades/${id}/reject`).then(r => r.data),
  completeTrade:     (id)  => axiosInstance.put(`/trades/${id}/complete`).then(r => r.data),
  cancelTrade:       (id)  => axiosInstance.put(`/trades/${id}/cancel`).then(r => r.data),
};

export const matchesService = {
  getRecommendations: () => axiosInstance.get("/match/recommendations").then(r => r.data),
  getMyMatches: () => axiosInstance.get("/match/matches").then(r => r.data),
};

export const ratingsService = {
  getMyRatings: (userId) =>
      axiosInstance.get(`/ratings/user/${userId}`).then(r => r.data),

  getAvgRating: (userId) =>
      axiosInstance.get(`/ratings/average/${userId}`).then(r => r.data),

  giveRating: (data) =>
      axiosInstance.post("/ratings", data).then(r => r.data),

  hasRatedTrade: (tradeId) =>
      axiosInstance.get(`/ratings/trade/${tradeId}/has-rated`).then(r => r.data),
};

export const notificationsService = {
  getAll:      (page = 0) => axiosInstance.get(`/notifications?page=${page}&size=20`).then(r => r.data),
  getUnread:   ()          => axiosInstance.get("/notifications/unread?page=0&size=5").then(r => r.data),
  markRead:    (id)        => axiosInstance.put(`/notifications/${id}/read`).then(r => r.data),
  markAllRead: ()          => axiosInstance.put("/notifications/read-all").then(r => r.data),
};

export const profileService = {
  getMe:    ()     => axiosInstance.get("/users/me").then(r => r.data),
  updateMe: (data) => axiosInstance.put("/users/me", data).then(r => r.data),
  getUser:  (id)   => axiosInstance.get(`/users/${id}`).then(r => r.data),
};

export const searchService = {
  searchSkills: (params) => axiosInstance.get("/search/skills", { params }).then(r => r.data),
  searchUsers:  (params) => axiosInstance.get("/search/users",  { params }).then(r => r.data),
};

export const meetingsService = {
  create: (data) =>
      axiosInstance.post("/meetings", data).then(r => r.data),

  getUpcoming: () =>
      axiosInstance.get("/meetings/upcoming").then(r => r.data),

  getHistory: () =>
      axiosInstance.get("/meetings/history").then(r => r.data),

  getByTradeId: (tradeId) =>
      axiosInstance.get(`/meetings/trade/${tradeId}`).then(r => r.data),

  getById: (id) =>
      axiosInstance.get(`/meetings/${id}`).then(r => r.data),

  reschedule: (id, data) =>
      axiosInstance.put(`/meetings/${id}/reschedule`, data).then(r => r.data),

  cancel: (id) =>
      axiosInstance.put(`/meetings/${id}/cancel`).then(r => r.data),
};

/**
 * Admin console API service.
 *
 * All methods call /api/admin/** which is protected server-side by:
 *   1. SecurityConfig: .requestMatchers("/api/admin/**").hasRole("ADMIN")
 *   2. @PreAuthorize("hasRole('ADMIN')") on every AdminController method
 *
 * Non-admin JWTs receive a 403 from the backend regardless of what the
 * frontend sends. This service is the client-side convenience layer only.
 *
 * Method → endpoint mapping:
 *
 *   getAnalytics()                    GET  /api/admin/analytics
 *   searchUsers(params)               GET  /api/admin/users
 *   blockUser(id, reason)             PUT  /api/admin/users/{id}/block
 *   unblockUser(id)                   PUT  /api/admin/users/{id}/unblock
 *   searchSkills(params)              GET  /api/admin/skills
 *   deleteSkill(id)                   DELETE /api/admin/skills/{id}
 *   listReviews(params)               GET  /api/admin/reviews
 *   deleteReview(id)                  DELETE /api/admin/reviews/{id}
 *   monitorTrades(params)             GET  /api/admin/trades
 */
export const adminService = {

  // ── Analytics ─────────────────────────────────────────────────────────────

  /**
   * Returns platform-wide metrics for the admin dashboard:
   * totalUsers, activeUsers, blockedUsers, newUsersLast7Days, newUsersLast30Days,
   * totalSkills, teachSkillsCount, learnSkillsCount,
   * totalTrades, tradesByStatus (map), newTradesLast7Days,
   * totalReviews, platformAverageRating.
   */
  getAnalytics: () =>
      axiosInstance.get("/admin/analytics").then(r => r.data),

  // ── Users ──────────────────────────────────────────────────────────────────

  /**
   * Searches/lists users with optional filters.
   *
   * @param {Object} params
   *   keyword  {string}  - matches fullName OR email, case-insensitive
   *   location {string}  - exact match, case-insensitive
   *   enabled  {boolean} - true=active only, false=blocked only, omit=both
   *   page     {number}  - 0-indexed
   *   size     {number}  - capped at 50 server-side
   *   sortBy   {string}  - "createdAt" (default, newest first) | "email"
   */
  searchUsers: (params) =>
      axiosInstance.get("/admin/users", { params }).then(r => r.data),

  /**
   * Blocks a user account.
   * The block takes effect immediately — the user's next API call is rejected
   * even if they currently have an active session.
   *
   * Guards enforced server-side:
   *   - Cannot block yourself
   *   - Cannot block another ROLE_ADMIN account
   *
   * @param {number} userId  - ID of the user to block
   * @param {string} reason  - optional reason string (max 500 chars)
   */
  blockUser: (userId, reason) =>
      axiosInstance.put(`/admin/users/${userId}/block`, { reason }).then(r => r.data),

  /**
   * Unblocks a previously blocked user account.
   * Clears blockedReason, blockedAt, blockedByAdminId.
   */
  unblockUser: (userId) =>
      axiosInstance.put(`/admin/users/${userId}/unblock`).then(r => r.data),

  // ── Skills ─────────────────────────────────────────────────────────────────

  /**
   * Lists ALL skills platform-wide (both TEACH and LEARN, all users).
   * Unlike the public marketplace search which restricts to TEACH + enabled owners.
   *
   * @param {Object} params
   *   keyword   {string}   - matches name OR description
   *   category  {string}   - exact match
   *   skillType {string}   - "TEACH" | "LEARN" | omit for both
   *   userId    {number}   - restrict to one user's listings
   *   page      {number}
   *   size      {number}
   */
  searchSkills: (params) =>
      axiosInstance.get("/admin/skills", { params }).then(r => r.data),

  /**
   * Hard-deletes a skill.
   * Returns 409 Conflict if the skill is still referenced by any trade.
   */
  deleteSkill: (skillId) =>
      axiosInstance.delete(`/admin/skills/${skillId}`),

  // ── Reviews ────────────────────────────────────────────────────────────────

  /**
   * Lists reviews platform-wide for moderation.
   *
   * @param {Object} params
   *   ratedUserId {number}  - filter by the user being rated
   *   minStars    {number}  - 1-5 inclusive
   *   maxStars    {number}  - 1-5 inclusive
   *   page        {number}
   *   size        {number}
   */
  listReviews: (params) =>
      axiosInstance.get("/admin/reviews", { params }).then(r => r.data),

  /**
   * Hard-deletes an inappropriate or fake review.
   * The rated user's average rating updates immediately (AVG is computed on demand).
   */
  deleteReview: (reviewId) =>
      axiosInstance.delete(`/admin/reviews/${reviewId}`),

  // ── Trades ─────────────────────────────────────────────────────────────────

  /**
   * Lists all trades platform-wide for monitoring.
   *
   * @param {Object} params
   *   status  {string}  - PENDING | ACCEPTED | REJECTED | CANCELLED | COMPLETED
   *   userId  {number}  - trades where this user is sender OR receiver
   *   page    {number}
   *   size    {number}
   */
  monitorTrades: (params) =>
      axiosInstance.get("/admin/trades", { params }).then(r => r.data),
};
