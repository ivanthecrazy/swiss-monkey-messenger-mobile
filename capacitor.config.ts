import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "io.swissmonkey.chat",
  appName: "Swiss Monkey",
  webDir: "dist",
  ios: {
    // Let the web content extend under the status bar; pages handle safe-area insets.
    contentInset: "never",
    // What shows around the keyboard's rounded top corners while the web view is
    // resized for it (otherwise black). Matches the composer behind it.
    backgroundColor: "#ffffff",
  },
};

export default config;
