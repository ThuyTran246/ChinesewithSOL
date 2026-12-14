import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";
import { handle } from "./core.mjs";

export default async (req: Request, context: Context) => {
  const store = getStore({ name: "sol-app", consistency: "strong" });
  // context.user is only set while the project is private (team login) and the
  // visitor is a logged-in team member. It is used solely to allow setting the
  // admin password.
  return handle(req, { store, user: context.user ?? null });
};

export const config: Config = {
  path: "/api/*",
};
