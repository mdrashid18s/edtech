import "server-only";
import { Portal } from "@edutech/shared/server";

/** The student website: only students can sign in here. */
export const portal = new Portal({
  name: "frontend",
  role: "student",
  loginPath: "/login",
  homePath: "/profile",
});

export const adminUrl = process.env.ADMIN_URL ?? "http://localhost:3011";
