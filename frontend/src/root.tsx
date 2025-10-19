import {
  Links,
  Meta,
  MetaFunction,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import "./tailwind.css";
import "./index.css";
import React from "react";
import { Toaster } from "react-hot-toast";
import { OnboardingGuard } from "#/components/onboarding-guard";

export const meta: MetaFunction = () => [
  { title: "Kooder - AI Software Engineer for Modern Development" },
  { charset: "utf-8" },
  { name: "viewport", content: "width=device-width, initial-scale=1" },
  { name: "application-name", content: "Kooder" },
  {
    name: "description",
    content:
      "Build full-stack applications faster with Kooder's AI-powered development platform. From frontend to backend, automate coding tasks, debug intelligently, and ship production-ready applications with your AI engineering assistant.",
  },
  { name: "theme-color", content: "#0f1012" },
  { name: "background-color", content: "#0a0a0a" },
  { name: "apple-mobile-web-app-capable", content: "yes" },
  { name: "apple-mobile-web-app-status-bar-style", content: "black" },
  { name: "apple-mobile-web-app-title", content: "Kooder" },
  { name: "format-detection", content: "telephone=no" },

  // Open Graph
  { property: "og:type", content: "website" },
  { property: "og:site_name", content: "Kooder" },
  {
    property: "og:title",
    content: "Kooder - AI Software Engineer for Modern Development",
  },
  {
    property: "og:description",
    content:
      "Build full-stack applications faster with Kooder's AI-powered development platform. From frontend to backend, automate coding tasks, debug intelligently, and ship production-ready applications with your AI engineering assistant.",
  },
  { property: "og:image", content: "/og-image.png" },
  { property: "og:image:width", content: "1200" },
  { property: "og:image:height", content: "630" },
  { property: "og:image:alt", content: "Kooder Platform Preview" },

  // Twitter
  { name: "twitter:card", content: "summary_large_image" },
  {
    name: "twitter:title",
    content: "Kooder - AI Software Engineer for Modern Development",
  },
  {
    name: "twitter:description",
    content:
      "Build full-stack applications faster with Kooder's AI-powered development platform. From frontend to backend, automate coding tasks, debug intelligently, and ship production-ready applications with your AI engineering assistant.",
  },
  { name: "twitter:image", content: "/og-image.png" },
];

export const links = () => [
  { rel: "manifest", href: "/site.webmanifest" },
  {
    rel: "icon",
    type: "image/png",
    sizes: "192x192",
    href: "/android-chrome-192x192.png",
  },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Geist+Sans:wght@100..900&family=Geist+Mono:wght@100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="font-sans antialiased">
        {children}
        <ScrollRestoration />
        <Scripts />
        <Toaster />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <OnboardingGuard>
      <Outlet />
    </OnboardingGuard>
  );
}