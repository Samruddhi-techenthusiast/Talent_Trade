import axiosInstance from "./axiosInstance";

export const skillsService = {
  getMySkills:  ()      => axiosInstance.get("/skills/me").then(r => r.data),
  addSkill:     (data)  => axiosInstance.post("/skills", data).then(r => r.data),
  updateSkill:  (id, d) => axiosInstance.put(`/skills/${id}`, d).then(r => r.data),
  deleteSkill:  (id)    => axiosInstance.delete(`/skills/${id}`),
  uploadSkillImage: (skillId, formData) =>
      axiosInstance.post(`/skills/${skillId}/image`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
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
};

export const ratingsService = {
  getMyRatings: (userId) => axiosInstance.get(`/ratings/user/${userId}`).then(r => r.data),
  getAvgRating: (userId) => axiosInstance.get(`/ratings/average/${userId}`).then(r => r.data),
  giveRating:   (data)   => axiosInstance.post("/ratings", data).then(r => r.data),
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

/**
 * Meetings API service.
 * All endpoints require JWT authentication (handled by axiosInstance interceptor).
 * Meetings can only be created for trades with status ACCEPTED.
 */
export const meetingsService = {
  /**
   * Schedule a new meeting for an accepted trade.
   * @param {Object} data - { tradeRequestId, title, description, meetingDate,
   *                          startTime, durationMinutes, topic }
   */
  create: (data) =>
      axiosInstance.post("/meetings", data).then(r => r.data),

  /**
   * Get all upcoming (SCHEDULED / RESCHEDULED) meetings for the current user.
   * Ordered by date and time ascending.
   */
  getUpcoming: () =>
      axiosInstance.get("/meetings/upcoming").then(r => r.data),

  /**
   * Get all completed meetings (history) for the current user.
   */
  getHistory: () =>
      axiosInstance.get("/meetings/history").then(r => r.data),

  /**
   * Get all meetings for a specific trade.
   * Only trade participants can call this.
   */
  getByTradeId: (tradeId) =>
      axiosInstance.get(`/meetings/trade/${tradeId}`).then(r => r.data),

  /**
   * Get a single meeting by its ID.
   */
  getById: (id) =>
      axiosInstance.get(`/meetings/${id}`).then(r => r.data),

  /**
   * Reschedule a meeting to a new date/time.
   * @param {number} id - meeting ID
   * @param {Object} data - { meetingDate, startTime, durationMinutes, reason }
   */
  reschedule: (id, data) =>
      axiosInstance.put(`/meetings/${id}/reschedule`, data).then(r => r.data),

  /**
   * Cancel a meeting. Cannot cancel COMPLETED meetings.
   */
  cancel: (id) =>
      axiosInstance.put(`/meetings/${id}/cancel`).then(r => r.data),
};
