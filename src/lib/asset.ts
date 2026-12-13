// EXPORTS: assetUrl
/**
 * 同源静态资源地址。线上挂在 /app/app_xxx 子路径下，
 * 一律用应用根路径拼，不要写裸根路径，也不要依赖 BASE_URL（有 CDN 时它指向 CDN 域名）。
 */
const BASE =
  (import.meta.env.MIAODA_CLIENT_BASE_PATH || '').replace(/\/$/, '') + '/';

export function assetUrl(path: string): string {
  return `${BASE}${path.replace(/^\//, '')}`;
}
