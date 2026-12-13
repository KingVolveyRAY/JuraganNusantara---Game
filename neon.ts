import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  auth: false,
  functions: {
    juraganapi: {
      name: "Juragan Nusantara Android API",
      source: "backend/index.ts",
    },
  },
  branch: (branch) => {
    if (branch.isDefault) {
      return {};
    }
    if (!branch.exists) {
      return { ttl: "7d" };
    }
    return {};
  },
});
