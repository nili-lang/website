import type { NextConfig } from "next";

// without these two next dev writes an AGENTS.md into the project
const config: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  // as text a browser shows them instead of saving them, and every powershell reads the one for windows as a string
  headers: async () => [
    {
      source: "/:script(install\\.sh|install\\.ps1)",
      headers: [
        { key: "Content-Type", value: "text/plain; charset=utf-8" },
        { key: "Cache-Control", value: "public, max-age=300" },
      ],
    },
  ],
};

export default config;
