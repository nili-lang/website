import type { NextConfig } from "next";

// without these two next dev writes an AGENTS.md into the project
const config: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
