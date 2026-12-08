import type { CapacitorConfig } from "@capacitor/cli";

const serverUrl = process.env.CAPACITOR_SERVER_URL?.trim();

const config: CapacitorConfig = {
  appId: "com.mcpatenz.costmint",
  appName: "CostMint",
  webDir: "mobile/www",
  server: serverUrl
    ? {
        url: serverUrl,
        cleartext: false,
      }
    : undefined,
  android: {
    allowMixedContent: false,
  },
};

export default config;
