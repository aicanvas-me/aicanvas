import type { NextConfig } from "next";
import { execSync } from "node:child_process";
import path from "node:path";
import renamedSlugs from "./app/lib/renamed-slugs.json";

function currentGitBranch(): string {
  try {
    return execSync("git branch --show-current", { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return "";
  }
}

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // Dev only: lets a cloudflared tunnel load the dev server's scripts (see MCP_PUBLIC_ORIGIN).
  allowedDevOrigins: ['*.trycloudflare.com'],
  turbopack: {
    root: path.resolve(__dirname),
  },
  // Barrel-optimize framer-motion so a named import only pulls in what it uses,
  // off every page's shared bundle. Pure build-time transform, no behavior change.
  experimental: {
    optimizePackageImports: ['framer-motion'],
    // No upgrade reminders for coding agents in AGENTS.md; upgrades are planned by hand.
    agentUpgrade: false,
    // A page loaded ahead by SiteLink is reused for 30s (the minimum), not the default
    // 5 minutes: pages show what the visitor can open, and that changes with a purchase.
    staleTimes: { static: 30 },
  },
  env: {
    NEXT_PUBLIC_GIT_BRANCH: currentGitBranch(),
  },
  // /r/[file], /api/component-code and /api/me/install-check all read
  // registry-data/*.json (the catalog + _manifest.json, via loadContentLookup)
  // with fs at request time. Those files are NOT traced as imports, so without
  // this they are absent from the deployed serverless function — /r/*.json 404s,
  // and the Code-tab / install-check routes would degrade (503 / fail-open).
  // This bundles them into each function. Top-level option in Next 16 (confirmed
  // against node_modules/next config-shared.d.ts).
  outputFileTracingIncludes: {
    "/r/[file]": ["./registry-data/*.json"],
    "/api/component-code": ["./registry-data/*.json"],
    "/api/me/install-check": ["./registry-data/*.json"],
    // The gated brain READER reads registry-data/_andromeda-brain.json with fs
    // at request time (underscore-prefixed, so /r can never serve it). The
    // parent /brain route is the public story and needs no bundle.
    "/design-systems/andromeda/brain/explore": ["./registry-data/*.json"],
    // Andromeda Pro's reader does the same fs read at request time; without its
    // own entry the JSON is not traced into the serverless bundle and the route
    // fails in production.
    "/design-systems/andromeda-pro/brain/explore": ["./registry-data/*.json"],
    // The component page reads the bundled remix prompts with fs at request
    // time, same as the readers above. Without its own entry the JSON is not
    // traced into the serverless bundle, the read throws ENOENT, and the Remix
    // panel silently disappears for everyone, subscribers included.
    "/design-systems/andromeda-pro/[component]": ["./registry-data/*.json"],
    // The image pack's two Pro files are read with fs at request time from the
    // injected (gitignored) Andromeda Pro tree.
    "/api/andromeda-pro/image-pack/[file]": ["./design-systems/andromeda-pro/image-pack/*"],
    // The paid icon styles' markup, read with fs and served only to Premium.
    "/icons/style-data/[style]": ["./.icons-data/*.json"],
    // Download all reads every style's markup and the shipped React files.
    "/api/icons/download": ["./.icons-data/*.json", "./public/icons-data/line.json", "./registry-data/icons*.json"],
    // Paid agent skills: the zips inject builds from the vault, served only to Premium.
    "/api/skills/[slug]/download": ["./skills-premium/*"],
    // Copy for agent reads each item's emitted registry JSON (app/md/_installed.ts)
    // with fs at request time on these routes and their markdown twins; without
    // an entry the read ENOENTs in production and the agent text loses the
    // install path and import line.
    "/components/[slug]": ["./registry-data/*.json"],
    "/design-systems/andromeda/[component]": ["./registry-data/*.json"],
    "/design-systems/andromeda/templates/mission-control": ["./registry-data/*.json"],
    "/design-systems/andromeda/templates/signal-room": ["./registry-data/*.json"],
    "/design-systems/andromeda/templates/service-order": ["./registry-data/*.json"],
    "/design-systems/andromeda/templates/resource-planning": ["./registry-data/*.json"],
    "/design-systems/andromeda-pro/templates/ai-chat": ["./registry-data/*.json"],
    "/design-systems/andromeda-pro/templates/fintech-landing": ["./registry-data/*.json"],
    "/design-systems/andromeda-pro/templates/sign-in": ["./registry-data/*.json"],
    "/design-systems/andromeda-pro/templates/sign-up": ["./registry-data/*.json"],
    "/design-systems/andromeda-pro/templates/city-operations": ["./registry-data/*.json"],
    "/design-systems/andromeda-pro/templates/service-order": ["./registry-data/*.json"],
    "/design-systems/andromeda-pro/templates/signal-room": ["./registry-data/*.json"],
    "/design-systems/andromeda-pro/templates/resource-planning": ["./registry-data/*.json"],
    "/design-systems/andromeda-pro/templates/mission-control": ["./registry-data/*.json"],
    "/md/components/[slug]": ["./registry-data/*.json"],
    "/md/design-systems/[system]/[component]": ["./registry-data/*.json"],
    "/md/design-systems/[system]/templates/[template]": ["./registry-data/*.json"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          // SAMEORIGIN, not DENY: block and template previews iframe their own origin.
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        // The AI agent consent screen: never framed (an Allow button under someone
        // else's page is the click-jack), never cached, never leaked in a Referer.
        source: "/oauth/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Cache-Control", value: "no-store" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
    ];
  },
  // Markdown twins for AI agents (app/md/*, built by lib/agent-markdown). Two
  // ways in, both answered from the same static route: the `.md` URL that the
  // page advertises with <link rel="alternate" type="text/markdown"> (Codex
  // follows it), and the page URL itself with Accept: text/markdown (Claude
  // Code, Cursor and Copilot send it alongside text/html; markdown wins the
  // tie). beforeFiles, so the rewrite runs before the prerendered HTML page
  // can answer. Browsers never send text/markdown, so they always get HTML.
  async rewrites() {
    const wantsMarkdown = [{ type: "header" as const, key: "accept", value: ".*text/markdown.*" }];
    return {
      beforeFiles: [
        { source: "/index.md", destination: "/md/home" },
        { source: "/", has: wantsMarkdown, destination: "/md/home" },
        { source: "/mcp.md", destination: "/md/mcp" },
        { source: "/mcp", has: wantsMarkdown, destination: "/md/mcp" },
        { source: "/components.md", destination: "/md/components" },
        { source: "/components/:slug.md", destination: "/md/components/:slug" },
        { source: "/components", has: wantsMarkdown, destination: "/md/components" },
        { source: "/components/:slug", has: wantsMarkdown, destination: "/md/components/:slug" },
        // A system's own pages (system, brain, foundation...) share the
        // :component shape; the twin answers those with the system overview.
        { source: "/design-systems/:system/templates/:template.md", destination: "/md/design-systems/:system/templates/:template" },
        { source: "/design-systems/:system/templates/:template", has: wantsMarkdown, destination: "/md/design-systems/:system/templates/:template" },
        { source: "/design-systems/:system.md", destination: "/md/design-systems/:system" },
        { source: "/design-systems/:system/:component.md", destination: "/md/design-systems/:system/:component" },
        { source: "/design-systems/:system", has: wantsMarkdown, destination: "/md/design-systems/:system" },
        { source: "/design-systems/:system/:component", has: wantsMarkdown, destination: "/md/design-systems/:system/:component" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      { source: "/r", destination: "/components", permanent: true },
      // The hosted MCP docs live in the docs section; this keeps an early link working.
      { source: "/mcp/docs", destination: "/docs/mcp", permanent: true },
      // The icons skill installs as aicanvas-icons; its page is /skills/icons.
      { source: "/skills/aicanvas-icons", destination: "/skills/icons", permanent: true },
      // AI Canvas Video was called whoosh; it installs as aicanvas-video.
      { source: "/skills/whoosh", destination: "/skills/video", permanent: true },
      { source: "/skills/aicanvas-video", destination: "/skills/video", permanent: true },
      // The Lab is off the site. Its routes stay in the tree, so these two
      // redirects are the whole switch: temporary (307) rather than permanent,
      // so browsers and crawlers do not cache the move if the Lab comes back.
      // `:path*` matches zero segments too, so it covers /lab itself.
      // LAB_ENABLED=1 in .env.local skips them, which is what keeps the Lab's
      // own worktree working after it syncs this file from main.
      ...(process.env.LAB_ENABLED === "1"
        ? []
        : [
            { source: "/lab/:path*", destination: "/components", permanent: false },
            { source: "/account/lab", destination: "/account/saved", permanent: false },
          ]),
      // The Andromeda overview was promoted to the system root; the old preview
      // URL permanently (308) redirects there so any stray link/index lands on
      // the canonical page.
      {
        source: "/design-systems/andromeda/overview",
        destination: "/design-systems/andromeda",
        permanent: true,
      },
      // The ideation Andromeda page duplicated the public showcase 1:1; retired
      // in favor of the canonical route. Permanent so any stray link/bookmark
      // lands on the live page.
      {
        source: "/ideation/design-systems/andromeda",
        destination: "/design-systems/andromeda/system",
        permanent: true,
      },
      // /showcase was renamed to /system. Permanent so old links/index land on it.
      {
        source: "/design-systems/andromeda/showcase",
        destination: "/design-systems/andromeda/system",
        permanent: true,
      },
      // The standalone Andromeda Button copied the design system's Button and
      // was retired. Its page and its install URL land on the system Button.
      {
        source: "/components/andromeda-button",
        destination: "/design-systems/andromeda/button",
        permanent: true,
      },
      {
        source: "/components/andromeda-button/:path*",
        destination: "/design-systems/andromeda/button",
        permanent: true,
      },
      {
        source: "/r/andromeda-button.json",
        destination: "/r/andromeda-button-system.json",
        permanent: true,
      },
      // Components whose link changed: the page, its markdown twin and the install URL.
      ...Object.entries(renamedSlugs).flatMap(([from, to]) => [
        { source: `/components/${from}`, destination: `/components/${to}`, permanent: true },
        { source: `/components/${from}/:path+`, destination: `/components/${to}/:path+`, permanent: true },
        { source: `/components/${from}.md`, destination: `/components/${to}.md`, permanent: true },
        { source: `/r/${from}.json`, destination: `/r/${to}.json`, permanent: true },
      ]),
      // The standalone Wild Morph was retired; its page lands on the component catalog.
      {
        source: "/components/wild-morph",
        destination: "/components",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
