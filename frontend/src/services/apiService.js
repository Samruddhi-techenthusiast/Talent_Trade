import axiosInstance from "./axiosInstance";

export const skillsService = {
  getMySkills:  ()      => axiosInstance.get("/skills/me").then(r => r.data),
  addSkill:     (data)  => axiosInstance.post("/skills", data).then(r => r.data),
  updateSkill:  (id, d) => axiosInstance.put(`/skills/${id}`, d).then(r => r.data),
  deleteSkill:  (id)    => axiosInstance.delete(`/skills/${id}`),

  /**
   * Uploads or replaces the image for a skill.
   * The hook (useSkillImageUpload) handles this call directly using
   * multipart/form-data — this method is provided for completeness
   * and for any future use that doesn't go through the hook.
   *
   * @param {number}    skillId  - the skill's database ID
   * @param {FormData}  formData - must contain a "file" key
   */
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
