import { getAlternative } from '@/app/(lib)/alternativas';
import AlternativeLanding, { alternativeMetadata } from '@/app/(components)/(content)/AlternativeLanding';

const a = getAlternative('agendapro');

export const metadata = alternativeMetadata(a);

export default function Page() {
  return <AlternativeLanding a={a} />;
}
