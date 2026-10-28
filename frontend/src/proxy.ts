import { createSecurityProxy } from "@edutech/shared/proxy";

export const proxy = createSecurityProxy({
  portal: "frontend",
  loginPath: "/login",
  protectedPaths: (path) => path.startsWith("/profile") || path.startsWith("/checkout"),
  // Razorpay Checkout (loaded only on the checkout page).
  scriptSrc: ["https://checkout.razorpay.com"],
  connectSrc: ["https://api.razorpay.com", "https://lumberjack.razorpay.com"],
  frameSrc: ["https://api.razorpay.com", "https://checkout.razorpay.com"],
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
