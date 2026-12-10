import { SiteManager } from '@/components/admin/SiteManager';
import { getSiteDocument } from '@/lib/db/site';
import { verifyAdminSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams?:Promise<{area?:string}>}){
  if (!(await verifyAdminSession())) redirect('/admintgadink');
  const [initial,params] = await Promise.all([getSiteDocument(), searchParams]);
  const initialPreview = await import('@/lib/db/site-editor-preview').then(m => m.renderSiteEditorPreview(initial.draft)).catch(() => '');
  return <SiteManager initial={initial} initialArea={params?.area} initialPreview={initialPreview} />;
}
