import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { StudyCaseHeader } from '@/components/public/study-case/StudyCaseHeader';
import { AuraFooter } from '@/components/public/study-case/AuraFooter';

export default function NotFound() {
  return (
    <div className="showcase" id="case-top">
      <StudyCaseHeader />
      <main id="main-content" tabIndex={-1} className="section-shell collection-page not-found-page">
        <Link className="text-link case-back" href="/#work">
          <ArrowLeft className="icon" aria-hidden="true" /> Back to portfolio
        </Link>
        <p className="work-category" style={{ color: 'var(--accent)', marginBottom: '12px' }}>
          404 · Not found
        </p>
        <h1 style={{ fontSize: 'clamp(34px, 5vw, 56px)', marginBottom: '16px' }}>
          Page not found.
        </h1>
        <p style={{ color: 'var(--secondary)', maxWidth: '52ch', marginBottom: '28px' }}>
          The page or case study you are looking for may have moved or is no longer published.
        </p>
        <div className="actions">
          <Link href="/#work" className="button button-primary">
            Back to portfolio
          </Link>
          <Link href="/works" className="button button-outline">
            Browse all works
          </Link>
        </div>
      </main>
      <AuraFooter />
    </div>
  );
}
