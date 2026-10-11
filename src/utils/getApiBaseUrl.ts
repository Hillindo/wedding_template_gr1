export const getApiBaseUrl = (): string =>
  (process.env.LARAVEL_API_URL ?? "").trim().replace(/\/+$/, "");
