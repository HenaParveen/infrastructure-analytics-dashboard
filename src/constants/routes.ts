export const ROUTES = {
  login: "/login",
  analytics: "/dashboard/analytics",
  dashboard: "/dashboard",
  authLogin: "/api/auth/login",
  authLogout: "/api/auth/logout",
  authMe: "/api/auth/me",
} as const;


export const DASHBOARD_PERMISSION = "dashboard:read";