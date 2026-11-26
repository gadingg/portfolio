import { WorksCollection } from '@/components/public/WorksCollection';
export const revalidate = 60;
export const metadata = { title: 'Visual Design · R. Gading Utama', description: 'Visual design collection by R. Gading Utama.', alternates: { canonical: '/design' } };
export default function Page() { return <WorksCollection kind="design" />; }
