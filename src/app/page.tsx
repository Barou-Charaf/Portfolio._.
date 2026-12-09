import { redirect } from 'next/navigation';
import { getPortfolio } from '@/lib/data';
export default async function Home() {
  const data = await getPortfolio();
  redirect('/' + data.settings.default_language);
}
