import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

/**
 * In-memory access token storage — NEVER persisted to localStorage/sessionStorage
 * to reduce XSS token-theft risk. Persistent session relies solely on the HttpOnly refresh cookie.
 */
let accessToken = null;
let refreshInFlight = null;
let authFailureHandler = null;

export function setAccessToken(token) {
  accessToken = token || null;
}

export function getAccessToken() {
  return accessToken;
}

export function setAuthFailureHandler(handler) {
  authFailureHandler = handler;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  if (accessToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url || '';

    const isAuthRoute =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/refresh') ||
      url.includes('/auth/logout');

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthRoute) {
      originalRequest._retry = true;
      try {
        if (!refreshInFlight) {
          refreshInFlight = refreshClient
            .post('/auth/refresh')
            .then((res) => {
              const nextToken = res.data?.data?.accessToken || null;
              setAccessToken(nextToken);
              return res.data?.data || null;
            })
            .finally(() => {
              refreshInFlight = null;
            });
        }
        const refreshed = await refreshInFlight;
        if (refreshed?.accessToken) {
          originalRequest.headers.Authorization = `Bearer ${refreshed.accessToken}`;
          return apiClient(originalRequest);
        }
      } catch {
        setAccessToken(null);
        authFailureHandler?.();
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Fetches backend health and database readiness safely.
 */
export async function fetchHealth() {
  const { data } = await apiClient.get('/health');
  return data.data;
}

/**
 * Fetches Salugu GP public profile metadata (clearly labeled verification status).
 */
export async function fetchPanchayatProfile() {
  const { data } = await apiClient.get('/public/panchayat');
  return data.data;
}

export async function fetchVerificationSummary() {
  const { data } = await apiClient.get('/public/verification-summary');
  return data.data;
}

export async function fetchPublicSettings() {
  const { data } = await apiClient.get('/public/settings');
  return data.data;
}

export async function fetchPublicAnnouncements(params = {}) {
  const { data } = await apiClient.get('/public/announcements', { params });
  return data;
}

export async function registerUser(payload) {
  const { data } = await apiClient.post('/auth/register', payload);
  return data.data;
}

export async function loginUser(payload) {
  const { data } = await apiClient.post('/auth/login', payload);
  return data.data;
}

export async function refreshSession() {
  const { data } = await refreshClient.post('/auth/refresh');
  return data.data;
}

export async function logoutUser() {
  const { data } = await apiClient.post('/auth/logout');
  return data.data;
}

export async function fetchMe() {
  const { data } = await apiClient.get('/auth/me');
  return data.data.user;
}

export async function updateMe(payload) {
  const { data } = await apiClient.patch('/auth/me', payload);
  return data.data.user;
}

export async function deleteMe() {
  const { data } = await apiClient.delete('/auth/me');
  return data.data;
}

export async function forgotPassword(email) {
  const { data } = await apiClient.post('/auth/forgot-password', { email });
  return data.data;
}

export async function resetPassword(payload) {
  const { data } = await apiClient.post('/auth/reset-password', payload);
  return data.data;
}

export async function fetchWards(params = {}) {
  const { data } = await apiClient.get('/wards', { params });
  return data;
}

export async function fetchWardDetail(wardNumber) {
  const { data } = await apiClient.get(`/wards/${wardNumber}`);
  return data.data;
}

export async function fetchWardDashboard(wardId) {
  const { data } = await apiClient.get(`/wards/${wardId}/dashboard`);
  return data.data;
}

export async function updateWardRecord(wardId, payload) {
  const { data } = await apiClient.patch(`/wards/${wardId}`, payload);
  return data.data;
}

export async function submitGuestGrievance(payload) {
  const { data } = await apiClient.post('/grievances/guest', payload);
  return data.data;
}

export async function submitAuthGrievance(payload) {
  const { data } = await apiClient.post('/grievances', payload);
  return data.data;
}

export async function trackGrievance(payload) {
  const { data } = await apiClient.post('/grievances/track', payload);
  return data.data;
}

export async function fetchMyGrievances() {
  const { data } = await apiClient.get('/grievances/mine');
  return data.data;
}

export async function fetchLegalArticles(params = {}) {
  const { data } = await apiClient.get('/legal/articles', { params });
  return data;
}

export async function fetchLegalArticle(slug) {
  const { data } = await apiClient.get(`/legal/articles/${slug}`);
  return data.data;
}

export async function fetchLegalSources() {
  const { data } = await apiClient.get('/legal/sources');
  return data.data;
}

export async function fetchConstitutionIndex() {
  const { data } = await apiClient.get('/legal/constitution');
  return data.data;
}

export async function fetchRightsAssistance(issue) {
  const { data } = await apiClient.get('/legal/assistance', {
    params: issue ? { issue } : {},
  });
  return data.data;
}

export async function fetchGramSabhaMeetings(params = {}) {
  const { data } = await apiClient.get('/governance/meetings', { params });
  return data;
}

export async function fetchResolutions(params = {}) {
  const { data } = await apiClient.get('/governance/resolutions', { params });
  return data;
}

export async function fetchApprovedProposals(params = {}) {
  const { data } = await apiClient.get('/governance/proposals', { params });
  return data;
}

export async function submitCommunityProposal(payload) {
  const { data } = await apiClient.post('/governance/proposals', payload);
  return data.data;
}

export async function trackCommunityProposal(payload) {
  const { data } = await apiClient.post('/governance/proposals/track', payload);
  return data.data;
}

export async function fetchGovernanceDirectory() {
  const { data } = await apiClient.get('/governance/directory');
  return data.data;
}

export async function fetchGpdpPriorities() {
  const { data } = await apiClient.get('/governance/gpdp-priorities');
  return data.data;
}

export async function fetchSocialAuditGuide() {
  const { data } = await apiClient.get('/governance/social-audit');
  return data.data;
}

export async function fetchSchemes(params = {}) {
  const { data } = await apiClient.get('/schemes', { params });
  return data;
}

export async function fetchSchemeCategories() {
  const { data } = await apiClient.get('/schemes/categories');
  return data.data;
}

export async function fetchSchemeDetail(slug) {
  const { data } = await apiClient.get(`/schemes/${slug}`);
  return data.data;
}

export async function checkAdvisoryEligibility(tags) {
  const { data } = await apiClient.post('/schemes/eligibility', { tags });
  return data.data;
}

export async function fetchCitizenServices(params = {}) {
  const { data } = await apiClient.get('/schemes/services', { params });
  return data.data;
}

export async function fetchDevelopmentProjects(params = {}) {
  const { data } = await apiClient.get('/development/projects', { params });
  return data;
}

export async function fetchDevelopmentProject(slug) {
  const { data } = await apiClient.get(`/development/projects/${slug}`);
  return data.data;
}

export async function fetchFinancialDashboard(params = {}) {
  const { data } = await apiClient.get('/development/dashboard', { params });
  return data.data;
}

export async function fetchFundingGuides() {
  const { data } = await apiClient.get('/development/funding-info');
  return data.data;
}

export async function fetchProjectCategories() {
  const { data } = await apiClient.get('/development/categories');
  return data.data;
}

export async function fetchCommunityResources(params = {}) {
  const { data } = await apiClient.get('/community/resources', { params });
  return data;
}

export async function fetchCommunityInstitutions(params = {}) {
  const { data } = await apiClient.get('/community/institutions', { params });
  return data;
}

export async function fetchHeritageArticles(params = {}) {
  const { data } = await apiClient.get('/heritage/articles', { params });
  return data;
}

export async function fetchHeritageArticle(slug) {
  const { data } = await apiClient.get(`/heritage/articles/${slug}`);
  return data.data;
}

export async function fetchCulturalEvents(params = {}) {
  const { data } = await apiClient.get('/heritage/events', { params });
  return data;
}

export async function fetchHeritageSources() {
  const { data } = await apiClient.get('/heritage/sources');
  return data.data;
}

export async function fetchMediaAlbums(params = {}) {
  const { data } = await apiClient.get('/media/albums', { params });
  return data;
}

export async function fetchMediaAlbum(slug) {
  const { data } = await apiClient.get(`/media/albums/${slug}`);
  return data.data;
}

export async function fetchStorageAdapterStatus() {
  const { data } = await apiClient.get('/media/adapter-status');
  return data.data;
}

export async function fetchGisSummary() {
  const { data } = await apiClient.get('/gis/summary');
  return data.data;
}

export async function fetchGisFeatures(params = {}) {
  const { data } = await apiClient.get('/gis/features', { params });
  return data;
}

export async function fetchAdminOverview() {
  const { data } = await apiClient.get('/admin/overview');
  return data.data;
}

export async function fetchAdminVerificationQueue(moduleKey) {
  const { data } = await apiClient.get('/admin/verification-queue', {
    params: moduleKey ? { module: moduleKey } : {},
  });
  return data;
}

export async function fetchAdminModeration() {
  const { data } = await apiClient.get('/admin/moderation');
  return data.data;
}

export async function fetchAdminAuditLogs(params = {}) {
  const { data } = await apiClient.get('/admin/audit-logs', { params });
  return data;
}

export async function fetchAdminAnthem() {
  const { data } = await apiClient.get('/admin/anthem');
  return data.data;
}

export async function updateAdminAnthem(payload) {
  const { data } = await apiClient.patch('/admin/anthem', payload);
  return data.data;
}

export async function updateLaunchIntroSetting(enabled) {
  const { data } = await apiClient.patch('/admin/settings/launch-intro', { enabled });
  return data.data;
}

export async function fetchGlobalSearch(params = {}) {
  const { data } = await apiClient.get('/search', { params });
  return data;
}

export async function fetchSearchSuggestions() {
  const { data } = await apiClient.get('/search/suggestions');
  return data.data;
}

export async function fetchNotifications(params = {}) {
  const { data } = await apiClient.get('/notifications', { params });
  return data;
}

export async function fetchUnreadCount() {
  const { data } = await apiClient.get('/notifications/unread-count');
  return data.data;
}

export async function markNotificationRead(id) {
  const { data } = await apiClient.patch(`/notifications/${id}/read`);
  return data.data;
}

export async function markAllNotificationsRead() {
  const { data } = await apiClient.post('/notifications/read-all');
  return data.data;
}

export async function fetchNotificationAdapters() {
  const { data } = await apiClient.get('/notifications/adapters');
  return data.data;
}

export async function fetchAiStatus() {
  const { data } = await apiClient.get('/ai/status');
  return data.data;
}

export async function askSaluguAi(question, lang = 'auto', history = []) {
  const { data } = await apiClient.post('/ai/ask', { question, lang, history });
  return data.data;
}

/* ---------- Phase 21: Salugu Community Media ---------- */
export async function fetchCommunityMediaStatus() {
  const { data } = await apiClient.get('/community-media/status');
  return data.data;
}
export async function fetchCommunityPosts(params = {}) {
  const { data } = await apiClient.get('/community-media/posts', { params });
  return data.data;
}
export async function fetchMyCommunityPosts() {
  const { data } = await apiClient.get('/community-media/mine');
  return data.data;
}
export async function fetchCommunityAlbums() {
  const { data } = await apiClient.get('/community-media/albums');
  return data.data;
}
export async function createCommunityAlbum(payload) {
  const { data } = await apiClient.post('/community-media/albums', payload);
  return data.data;
}
export async function createCommunityPost(payload) {
  const { data } = await apiClient.post('/community-media/posts', payload);
  return data.data;
}
export async function updateCommunityPost(id, payload) {
  const { data } = await apiClient.patch(`/community-media/posts/${id}`, payload);
  return data.data;
}
export async function deleteCommunityPost(id) {
  const { data } = await apiClient.delete(`/community-media/posts/${id}`);
  return data.data;
}
export async function toggleCommunityLike(id) {
  const { data } = await apiClient.post(`/community-media/posts/${id}/like`);
  return data.data;
}
export async function fetchCommunityComments(id) {
  const { data } = await apiClient.get(`/community-media/posts/${id}/comments`);
  return data.data;
}
export async function addCommunityComment(id, body) {
  const { data } = await apiClient.post(`/community-media/posts/${id}/comments`, { body });
  return data.data;
}
export async function reportCommunityPost(id, payload) {
  const { data } = await apiClient.post(`/community-media/posts/${id}/report`, payload);
  return data.data;
}

/* ---------- Phase 21: Salugu Connect (WebRTC + Socket.IO) ---------- */
export async function fetchConnectConfig() {
  const { data } = await apiClient.get('/connect/config');
  return data.data;
}
export async function fetchConnectRooms() {
  const { data } = await apiClient.get('/connect/rooms');
  return data.data;
}
export async function createConnectRoom(payload) {
  const { data } = await apiClient.post('/connect/rooms', payload);
  return data.data;
}
export async function endConnectRoom(roomCode) {
  const { data } = await apiClient.post(`/connect/rooms/${roomCode}/end`);
  return data.data;
}

/**
 * Extracts a safe, user-friendly error message from an Axios response error.
 */
export function getApiErrorMessage(err, fallback) {
  return err?.response?.data?.error?.message || fallback;
}
