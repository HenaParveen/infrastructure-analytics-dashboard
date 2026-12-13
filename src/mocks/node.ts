import "server-only";


import { setupServer } from "msw/node";
import { authHandlers } from "./auth";
import { inventoryHandlers } from "./inventory";
import { analyticsHandlers } from "./analytics";


export const mockServer = setupServer(
  ...authHandlers,
  ...inventoryHandlers,
  ...analyticsHandlers
);