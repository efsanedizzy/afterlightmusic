export type SitesEnv = {
  DB: D1Database;
  BUCKET: R2Bucket;
};

declare global {
  var __AFTERLIGHT_ENV__: SitesEnv | undefined;
}

export function getSitesEnv(): SitesEnv {
  if (!globalThis.__AFTERLIGHT_ENV__) throw new Error("Storage is not available yet.");
  return globalThis.__AFTERLIGHT_ENV__;
}
