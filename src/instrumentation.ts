export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getAuthConfig } =
      await import("./app/api/_shared/env");


    const { getInventoryConfig } =
      await import("./app/api/devices/_server/inventory.config");


    const { getAnalyticsConfig } =
      await import("./app/api/analytics/_server/analytics.config");


    const auth = getAuthConfig();
    const inventory = getInventoryConfig();
    const analytics = getAnalyticsConfig();


    if (
      auth.mode === "mock" ||
      inventory.mode === "mock" ||
      analytics.mode === "mock"
    ) {
      const { mockServer } = await import("./mocks/node");
      mockServer.listen({ onUnhandledRequest: "bypass" });
    }
  }
}