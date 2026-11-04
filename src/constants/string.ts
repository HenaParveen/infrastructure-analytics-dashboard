export const AUTH_TEXT = {
  app: {
    name: "Infrastructure Analytics",
    initials: "IA",
    eyebrow: "ONE WORKSPACE. A CLEARER PICTURE.",
    headline: "Understand your infrastructure.",
    headlineNext: "Act with confidence.",
    description:
      "Bring device inventory, performance metrics and alerts into one focused workspace.",
    sourcesLabel: "Planned data sources",
    sources: ["Inventory", "Metrics", "Alerts"],
    footer: "Visibility. Context. Better decisions.",
  },
  login: {
    title: "Welcome back",
    pageTitle: "Sign in",
    subtitle: "Sign in to your analytics workspace.",
    email: "Work email (required)",
    emailPlaceholder: "you@company.com",
    password: "Password (required)",
    showPassword: "Show password",
    hidePassword: "Hide password",
    submit: "Sign in",
    mockLabel: "Local demo · Test identity",
    liveLabel: "Workspace sign in",
    mockNote:
      "Test identity is active. Use only the configured demo credentials, not your company password.",
    liveNote: "Use your organization's approved sign-in credentials.",
  },


  dashboard: {
    title: "Infrastructure dashboard",
    description:
      "Your protected workspace is ready. Device analytics will be connected in the next milestone.",
    signedInAs: "Signed in as",
    userId: "User ID",
    access: "Dashboard access verified",
    mockNote:
      "Local demo: identity is mocked; token verification and access checks are active.",
    denied:
      "You are signed in, but do not have permission to view this dashboard.",
    logout: "Sign out",
    retry: "Try again",
    loadError: "The workspace could not be loaded. Please try again.",
  },


  common: {
    pending: "Please wait…",
    networkError: "Unable to connect. Please try again.",
  },

  errors: {
  400: "Please check your input.",
  401: "Invalid email or password.",
  403: "Access denied.",
  413: "Request is too large.",
  415: "Unsupported request format.",
  429: "Too many attempts. Try again later.",
  503: "Service temporarily unavailable.",
} as Record<number, string>,



}as const;

export const INVENTORY_TEXT = {
  description: "Inventory snapshot for your authorized workspace.",


  summaryLabel: "Device summary",


  cards: {
    total: "Total devices",
    online: "Online",
    offline: "Offline",
  },


  tableTitle: "Devices",
  tableCaption: "Authorized device inventory preview",
  tableRegion: "Device table; scroll horizontally on smaller screens",


  columns: {
    name: "Device name",
    type: "Type",
    location: "Location",
    status: "Status",
  },


  statuses: {
    online: "Online",
    offline: "Offline",
    unknown: "Unknown",
  },


  unavailable: "Not reported",


  preview: (shown: number, total: number) =>
    `Showing ${shown} of ${total} authorized devices`,


  unknownCount: (count: number) =>
    `Status not reported for ${count} ${
      count === 1 ? "device" : "devices"
    }.`,


  loading: "Loading device inventory…",


  emptyTitle: "No devices found",
  emptyDescription:
    "The inventory source returned no devices for your access scope.",


  errorTitle: "Inventory is unavailable",
  errorDescription:
    "Device data could not be loaded. Please try again.",


  refresh: "Refresh data",
  retry: "Try again",


  sources: {
    mock: "Demo inventory · Sample data",
    live: "Connected inventory source",
  },
} as const;

