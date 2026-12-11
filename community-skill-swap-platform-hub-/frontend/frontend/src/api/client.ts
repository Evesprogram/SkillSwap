import type {
  Match,
  NotificationItem,
  PartnerContact,
  ReciprocalMatch,
  ReviewItem,
  Skill,
  User,
} from "../types";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

let _token = localStorage.getItem("token") || "";

export function token(): string {
  return _token;
}

export function setToken(t: string) {
  _token = t;
  localStorage.setItem("token", t);
}

export function setSession(tokenStr: string, userObj?: User) {
  _token = tokenStr;
  localStorage.setItem("token", tokenStr);
  if (userObj) {
    localStorage.setItem("user", JSON.stringify(userObj));
  }
}

export function clearSession() {
  _token = "";
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

export function getUser(): User | null {
  const data = localStorage.getItem("user");
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

// Waits for the given number of milliseconds
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Wakes the hosted API, which sleeps when idle. Safe to call at any time.
export function warmUpApi() {
  fetch(`${API_BASE}/health`).catch(() => {
    // Ignore errors, this is only a wake up call
  });
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (_token) {
    headers["Authorization"] = `Bearer ${_token}`;
  }

  // The free server can take up to a minute to wake up after being idle.
  // A network failure means no response arrived, so retry a few times
  // before giving up. Duplicate requests are rejected by the server anyway.
  let res: Response | undefined;

  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      res = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers,
      });
      break;
    } catch {
      // Wait 5, 10, 15 and 20 seconds between tries
      await sleep(5000 * (attempt + 1));
    }
  }

  if (!res) {
    throw new Error(
      "The server is waking up. Please wait a moment and try again."
    );
  }

  // Expired or invalid token on a logged-in request: clear it and go to login
  if (res.status === 401 && _token) {
    clearSession();
    if (window.location.pathname !== "/login") {
      window.location.href = "/login";
    }
    throw new Error("Your session expired. Please sign in again.");
  }

  if (!res.ok) {
    let errorMsg = `Request failed: ${res.status} ${res.statusText}`;
    try {
      const errorData = await res.json();
      errorMsg =
        errorData.message || errorData.title || JSON.stringify(errorData);
    } catch {
      try {
        const text = await res.text();
        if (text) errorMsg = text;
      } catch {
        // fallback to default error message
      }
    }
    throw new Error(errorMsg);
  }

  if (res.status === 204) {
    return {} as T;
  }

  return res.json();
}

type BackendSwapItem = {
  id: number;
  requesterId: number;
  requesterName: string;
  recipientId: number;
  recipientName: string;
  mySkillId: number;
  mySkill: string;
  theirSkillId: number;
  theirSkill: string;
  deliveryMethod: string;
  proposalNote?: string;
  status: string;
  createdAt: string;
  completedAt?: string;
  requesterLocation?: string;
  requesterRating?: number;
  recipientLocation?: string;
  recipientRating?: number;
  hasReviewed?: boolean;
  myRating?: number | null;
  myComment?: string | null;
  myReviewedAt?: string | null;
};

export const api = {
  // Auth
  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
    province: string;
    city: string;
  }) =>
    request<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (dto: { email: string; password: string }) =>
    request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(dto),
    }).then((res) => {
      if (res.token) setSession(res.token, res.user);
      return res;
    }),

  verifyEmail: (dto: { email: string; otpCode: string }) =>
    request<{ success: boolean; message: string }>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  resendOtp: (dto: { email: string }) =>
    request<{ message: string }>("/auth/resend-otp", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  forgotPassword: (dto: { email: string }) =>
    request<{ message: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  verifyResetOtp: (dto: { email: string; otpCode: string }) =>
    request<{ success: boolean; message: string }>("/auth/verify-reset-otp", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  resetPassword: (dto: {
    email: string;
    otpCode: string;
    newPassword: string;
    confirmPassword: string;
  }) =>
    request<{ success: boolean; message: string }>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  // User
  me: () => request<User>("/users/me"),

  updateProfile: (dto: {
    firstName: string;
    lastName: string;
    province: string;
    city: string;
    bio: string;
  }) =>
    request<{ message: string }>("/users/me", {
      method: "PUT",
      body: JSON.stringify(dto),
    }),

  // How accepted swap partners may contact you
  getContactPreferences: () =>
    request<{
      contactByEmail: boolean;
      contactByWhatsApp: boolean;
      whatsAppNumber: string | null;
    }>("/users/me/contact-preferences"),

  updateContactPreferences: (dto: {
    contactByEmail: boolean;
    contactByWhatsApp: boolean;
    whatsAppNumber: string | null;
  }) =>
    request<{
      contactByEmail: boolean;
      contactByWhatsApp: boolean;
      whatsAppNumber: string | null;
    }>("/users/me/contact-preferences", {
      method: "PUT",
      body: JSON.stringify(dto),
    }),

  // Public profile of any member, including their skills
  getFullProfile: (id: number) =>
    request<{
      id: number;
      name: string;
      location: string;
      bio: string;
      averageRating: number;
      skills: {
        id: number;
        skillName: string;
        category: string;
        isTeaching: boolean;
        proficiency: string;
        deliveryMethod: string;
        availability: string;
        description: string;
      }[];
    }>(`/users/${id}/full-profile`),

  // Skills
  skills: (queryStr = "") => {
    const q = queryStr.startsWith("?")
      ? queryStr
      : queryStr
      ? `?${queryStr}`
      : "";
    return request<Skill[]>(`/skills${q}`);
  },

  mySkills: () =>
    request<
      {
        id: number;
        skillName: string;
        category: string;
        isTeaching: boolean;
        proficiency: string;
        deliveryMethod: string;
        availability: string;
        description: string;
      }[]
    >("/user-skills/me"),

  addUserSkill: (dto: {
    skillName: string;
    category: string;
    isTeaching: boolean;
    proficiency: string;
    deliveryMethod: string;
    availability: string;
    description: string;
  }) =>
    request<{
      id: number;
      skillName: string;
      category: string;
      isTeaching: boolean;
      proficiency: string;
      deliveryMethod: string;
      availability: string;
      description: string;
    }>("/user-skills", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  updateUserSkill: (
    id: number,
    dto: {
      skillName: string;
      category: string;
      isTeaching: boolean;
      proficiency: string;
      deliveryMethod: string;
      availability: string;
      description: string;
    }
  ) =>
    request<{
      id: number;
      skillName: string;
      category: string;
      isTeaching: boolean;
      proficiency: string;
      deliveryMethod: string;
      availability: string;
      description: string;
    }>(`/user-skills/${id}`, {
      method: "PUT",
      body: JSON.stringify(dto),
    }),

  deleteUserSkill: (id: number) =>
    request<void>(`/user-skills/${id}`, {
      method: "DELETE",
    }),

  addSkill: (dto: { name: string; category: string; isTeaching: boolean }) =>
    request<Skill>("/skills", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  // Matches
  matches: () => request<Match[]>("/matches"),

  reciprocalMatches: () => request<ReciprocalMatch[]>("/matches/reciprocal"),

  proposeSwap: (dto: {
    recipientId: number;
    mySkillId: number;
    theirSkillId: number;
    deliveryMethod: string;
    proposalNote?: string | null;
  }) =>
    request("/swaps/propose", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  getMySwaps: (status?: string) => {
    const query = status ? `?status=${encodeURIComponent(status)}` : "";
    return request<BackendSwapItem[]>(`/swaps/my-swaps${query}`);
  },

  updateSwapStatus: (id: number, status: string) =>
    request<BackendSwapItem>(`/swaps/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  getPartnerContact: (id: number) =>
    request<PartnerContact>(`/swaps/${id}/partner-contact`),

  submitReview: (
    swapId: number,
    dto: {
      overallRating: number;
      skillKnowledgeRating: number;
      reliabilityRating: number;
      communicationRating: number;
      wouldSwapAgain: boolean;
      comment?: string | null;
    }
  ) =>
    request<ReviewItem>(`/swaps/${swapId}/reviews`, {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  createMatch: (dto: { skillId: number; recipientId: number }) =>
    request<Match>("/matches", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  updateMatch: (id: number, status: string) =>
    request<Match>(`/matches/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  // Notifications
  getNotifications: () => request<NotificationItem[]>("/notifications"),

  getUnreadNotificationCount: () =>
    request<{ count: number }>("/notifications/unread-count"),

  markNotificationRead: (id: number) =>
    request<{ message: string }>(`/notifications/${id}/read`, {
      method: "PUT",
    }),

  markAllNotificationsRead: () =>
    request<{ message: string; count: number }>("/notifications/read-all", {
      method: "PUT",
    }),
};
