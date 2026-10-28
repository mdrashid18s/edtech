import "server-only";
import { Portal } from "@edutech/shared/server";

/** The teacher admin panel: only teachers can sign in here. */
export const portal = new Portal({
  name: "backend",
  role: "teacher",
  loginPath: "/login",
  homePath: "/",
});

export const siteUrl = process.env.SITE_URL ?? "http://localhost:3010";
