import { createSecurityProxy } from "@edutech/shared/proxy";

const publicPaths = ["/login", "/forgot-password", "/reset-password"];

export const proxy = createSecurityProxy({
  portal: "backend",
  loginPath: "/login",
  // The whole admin panel is private except the auth screens.
  protectedPaths: (path) => !publicPaths.some((p) => path === p || path.startsWith(`${p}/`)),
  imgSrc: [process.env.API_PUBLIC_ORIGIN ?? ""].filter(Boolean),
});

export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico)$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
