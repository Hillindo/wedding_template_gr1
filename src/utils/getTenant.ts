import { headers } from 'next/headers';
import { resolveTenant } from './resolveTenant';

export const getTenant = () => {
  const headersList = headers();
  return resolveTenant({
    host: headersList.get('host'),
    forwardedHost: headersList.get('x-forwarded-host'),
    tenantId: process.env.TENANT_ID,
    developmentTenantId: process.env.NEXT_PUBLIC_TENANT_ID,
    development: process.env.NODE_ENV === 'development',
  });
};
