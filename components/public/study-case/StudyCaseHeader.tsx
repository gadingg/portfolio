'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';

export function StudyCaseHeader({ projectTitle }: { projectTitle?: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const close = () => dialogRef.current?.close();
  useEffect(() => {
    const update = () => setIsScrolled(window.scrollY > 16);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('pageshow', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('pageshow', update);
    };
  }, []);

  return <>
    <header className={`portfolio-header${isScrolled ? ' is-scrolled' : ''}`}>
      <Link className="wordmark" href="/" aria-label="R. Gading Utama, home">gading<span aria-hidden="true">.</span></Link>
      <nav className="desktop-nav" aria-label={projectTitle ? `Navigation from ${projectTitle}` : 'Main navigation'}>
        <Link href="/#work">Selected works</Link><Link href="/#about">About</Link>
      </nav>
      <Link className="header-contact" href="/#contact">Let’s talk <MessageCircle className="icon" aria-hidden="true" /></Link>
      <button type="button" className="menu-toggle" aria-label="Open menu" title="Open menu" aria-controls="case-menu" aria-expanded={isOpen} onClick={() => { dialogRef.current?.showModal(); setIsOpen(true); }}><Menu className="icon" aria-hidden="true" /></button>
    </header>
    <dialog id="case-menu" className="menu-dialog" ref={dialogRef} aria-labelledby="case-menu-title" onClose={() => setIsOpen(false)} onClick={(event) => {
      if (event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
    }}>
      <div className="dialog-top"><h2 id="case-menu-title">Menu</h2><button className="work-dialog-close" type="button" aria-label="Close menu" onClick={close}><X className="icon" aria-hidden="true" /></button></div>
      <nav aria-label="Mobile navigation"><Link href="/webapp" onClick={close}>Website / Apps</Link><Link href="/design" onClick={close}>Visual Design</Link><Link href="/video" onClick={close}>Branding &amp; Video</Link><Link href="/#about" onClick={close}>About Gading</Link><Link href="/#contact" onClick={close}>Let’s talk</Link></nav>
    </dialog>
  </>;
}
