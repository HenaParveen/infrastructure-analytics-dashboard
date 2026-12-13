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


export const EXPLORER_TEXT = {
  legend: "Find devices",


  search: "Search devices",
  searchHint:
    "Search by name, ID, type or location. Press Enter or Apply filters.",
  searchPlaceholder: "Example: router or Pune",


  status: "Status",
  allStatuses: "All statuses",


  sort: "Sort by",
  sorts: {
    "name-asc": "Name: A to Z",
    "name-desc": "Name: Z to A",
    "type-asc": "Type: A to Z",
    "type-desc": "Type: Z to A",
    "location-asc": "Location: A to Z",
    "location-desc": "Location: Z to A",
    "status-asc": "Status: A to Z",
    "status-desc": "Status: Z to A",
  },


  apply: "Apply filters",
  reset: "Reset filters",


  summaryNote:
    "Summary cards cover all authorized devices. Filters apply only to the table.",


  tableCaption:
    "Authorized device inventory matching the current filters",


  results: (from: number, to: number, total: number) =>
    `Showing ${from}-${to} of ${total} matching devices`,


  page: (current: number, total: number) =>
    `Page ${current} of ${total}`,


  pagination: "Device results pages",
  previous: "Previous",
  next: "Next",


  noMatches: "No matching devices",
  noMatchesDescription:
    "Try a different search or reset the filters. Your inventory is not empty.",


  invalidTitle: "These filters are not valid",
  invalidDescription:
    "Use one value per filter, a positive page number and a search of at most 80 characters.",
} as const;

export const ANALYTICS_TEXT = {
  title: "Multi-source analytics",
  description:
    "Inventory, utilization and request history for your authorized workspace.",


  back: "Back to devices",
  loading: "Loading analytics…",
  refresh: "Refresh analytics",


  inventory: "Inventory summary",
  utilization: "Reported utilization",
  history: "Request history",


  labels: {
    total: "Total devices",
    online: "Online",
    offline: "Offline",
    unknown: "Unknown",
  },


  cpu: "CPU usage",
  memory: "Memory usage",
  measuredAt: "Reported at (UTC)",


  date: "Date",
  requests: "Requests",
  tableCaption: "Reported requests by date",
  tableRegion: "Request history; scroll horizontally if needed",


  empty: "No request history was reported.",
  unavailable:
    "This data source is unavailable. No zero values have been substituted.",
  partial:
    "Some sources are unavailable. Other sections show the data that was successfully loaded.",
  error: "Analytics could not be loaded. Please try again.",


  sources: {
    mock: "Mock source · Fictional sample data",
    live: "Live source",
  },
} as const;

export const ANALYTICS_CHART_TEXT = {
  open: "View analytics",
  noDevices: "No devices were reported for this workspace.",
  historyNote: "Only reported dates are plotted. The table lists the exact counts.",
} as const;