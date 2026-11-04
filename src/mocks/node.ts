import "server-only";


import { setupServer } from "msw/node";
import { authHandlers } from "./auth";
import { inventoryHandlers } from "./inventory";


export const mockServer = setupServer(
  ...authHandlers,
  ...inventoryHandlers
);