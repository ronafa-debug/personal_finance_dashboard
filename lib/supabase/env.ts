export function getSupabaseEnv() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

  // /rest/v1 등이 붙으면 Auth 요청이 Invalid path 오류를 낸다.
  const url = rawUrl
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/rest\/v1$/i, "")
    .replace(/\/auth\/v1$/i, "");

  return {
    url,
    anonKey: anonKey.trim(),
    isConfigured: Boolean(
      url &&
        anonKey &&
        !url.includes("YOUR_PROJECT_REF") &&
        anonKey !== "YOUR_SUPABASE_ANON_KEY"
    ),
  };
}
