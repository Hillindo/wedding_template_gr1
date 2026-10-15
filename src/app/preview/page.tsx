import InvitationPageWrapper from '../InvitationPageWrapper';
import { DEMO } from '../previewData';

// Preview selalu memakai data demo lokal, baik saat development maupun
// deployment production. Nama tamu tetap dibaca dari ?to=.
export default function PreviewPage() {
  return (
    <InvitationPageWrapper
      data={DEMO}
      guestName="Bapak / Ibu / Saudara/i"
    />
  );
}
