/**
 * Which deploy this is, on any host. Vercel sets VERCEL_ENV itself; on Cloudflare
 * (or any other host) set DEPLOY_ENV to "production" or "preview" instead.
 */
export function deployEnv(): "production" | "preview" | "development" {
  const v = process.env.VERCEL_ENV ?? process.env.DEPLOY_ENV;
  return v === "production" || v === "preview" ? v : "development";
}

export const isProductionDeploy = () => deployEnv() === "production";
