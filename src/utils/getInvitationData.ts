import axios from "axios";
import { getApiBaseUrl } from "./getApiBaseUrl";

export async function getInvitationData(tenant: string | null) {
  if (!tenant) {
    return { data: null, error: "Buka tautan subdomain undangan yang diberikan pemilik undangan. Untuk deployment satu undangan, atur TENANT_ID di environment template.", code: "tenant-missing" };
  }

  const apiBaseUrl = getApiBaseUrl();

  if (!apiBaseUrl) {
    return {
      data: null,
      error: "Alamat sumber data belum dikonfigurasi. Atur LARAVEL_API_URL pada environment template.",
      code: "configuration",
    };
  }

  try {
    const backend = new URL(apiBaseUrl);
    if (!["https:", "http:"].includes(backend.protocol) || backend.pathname.endsWith("/api") || backend.search || backend.hash) {
      throw new Error("Invalid backend base URL");
    }
  } catch {
    return { data: null, error: "LARAVEL_API_URL harus berupa alamat backend Laravel, misalnya https://tamunelo.xyz, tanpa /api atau query string.", code: "configuration" };
  }

  const missing = () => ({ data: null, error: "Nama undangan ini tidak ditemukan pada sumber data yang terhubung. Periksa ejaan subdomain dan pastikan LARAVEL_API_URL mengarah ke backend yang menyimpan akun tersebut.", code: "tenant-not-found" });
  try {
    const response = await axios.get(
      `${apiBaseUrl}/api/invitation/${encodeURIComponent(tenant)}`,
      { timeout: 15000 },
    );

    if (String(response.data?.status) === "404") {
      console.warn(`[invitation] Tenant not found: ${tenant}; backend: ${new URL(apiBaseUrl).origin}`);
      return missing();
    }

    if (!Array.isArray(response.data?.bridegroom) || !Array.isArray(response.data?.event)) {
      return { data: null, error: "Sumber data tidak mengembalikan respons undangan yang valid. Pastikan LARAVEL_API_URL menunjuk ke backend Laravel yang benar.", code: "invalid-response" };
    }
    // Pass the server-resolved tenant to client interactions too (RSVP/messages).
    return { data: { ...response.data, invitationTenant: tenant }, error: null, code: null };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return missing();
    console.error(`[invitation] Fetch failed for ${tenant}:`, axios.isAxiosError(error) ? { code: error.code, status: error.response?.status } : "request error");
    return { data: null, error: "Data undangan belum dapat dimuat. Silakan coba lagi beberapa saat atau hubungi pemilik undangan.", code: "unavailable" };
  }
}
