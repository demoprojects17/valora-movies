import { fileURLToPath } from "node:url";
import { SECURITY_HEADERS } from "./lib/security.js";

export default {
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: SECURITY_HEADERS,
      },
    ];
  },
};
