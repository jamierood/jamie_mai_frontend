import { defineConfig } from "@trigger.dev/sdk";

export default defineConfig({
  project: "proj_wcsnlqxzdpvbcfbgsvtj",
  dirs: ["./lib/jobs"],
  maxDuration: 300, // 5 minutes max per task run
});
