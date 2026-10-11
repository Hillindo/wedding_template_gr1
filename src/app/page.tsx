import { getTenant } from '../utils/getTenant';
import { getInvitationData } from '../utils/getInvitationData';
import InvitationPageWrapper from './InvitationPageWrapper';
import InvitationLoadError from './component/InvitationLoadError';

export default async function Home({ searchParams }: { searchParams: { to?: string } }) {
  const tenant = getTenant();
  const { data, error, code } = await getInvitationData(tenant);
  const guestName = searchParams.to ? searchParams.to.replaceAll("-", " ") : null;

  if (error) {
    return <InvitationLoadError tenant={tenant} error={error} code={code} />;
  }

  return <InvitationPageWrapper data={data} guestName={guestName} />;
}
