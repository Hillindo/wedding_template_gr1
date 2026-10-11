type TenantInput = {
  host: string | null;
  forwardedHost?: string | null;
  tenantId?: string;
  developmentTenantId?: string;
  development?: boolean;
};

const validTenant = (value: string | undefined): string | null => {
  const tenant = value?.trim().toLowerCase();
  return tenant && /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(tenant) ? tenant : null;
};

export function resolveTenant(input: TenantInput): string | null {
  // A fixed tenant is useful for one-invitation deployments and platform URLs.
  // Leave TENANT_ID unset when serving many invitation subdomains.
  if (input.tenantId?.trim()) return validTenant(input.tenantId);
  if (input.development && input.developmentTenantId?.trim()) {
    return validTenant(input.developmentTenantId);
  }

  const host = (input.forwardedHost || input.host)?.split(',')[0].trim();
  if (!host) return null;
  try {
    const hostname = new URL(`http://${host}`).hostname.toLowerCase().replace(/\.$/, '');
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname.includes(':')
      || /^\d+\.\d+\.\d+\.\d+$/.test(hostname)
      || ['railway.app', 'vercel.app', 'netlify.app'].some((domain) => hostname === domain || hostname.endsWith(`.${domain}`))) {
      return null;
    }
    const parts = hostname.split('.');
    if (parts.length < 3 || parts[0] === 'www') return null;
    return validTenant(parts[0]);
  } catch {
    return null;
  }
}
