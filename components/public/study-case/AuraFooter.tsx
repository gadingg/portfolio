import { paletteCSS } from '@/lib/public-palette';
import { ArrowUp, Instagram, Linkedin, Mail, MessageCircle } from 'lucide-react';
import { getPublicSite } from '@/lib/db/site';
import { CopyEmailButton } from '../CopyEmailButton';

function renderContactTitle(title: string) {
  const lines = title.split('\n');
  return lines.map((line, i) => {
    if (i !== lines.length - 1) return <span key={i}>{i > 0 && <br />}{line}</span>;
    const at = line.lastIndexOf(' ');
    return (
      <span key={i}>
        {i > 0 && <br />}
        {at < 0 ? '' : line.slice(0, at + 1)}
        <em>{line.slice(at + 1)}</em>
      </span>
    );
  });
}

export async function AuraFooter() {
  const {values,cv,palette}=await getPublicSite();
  return <>
    <style data-public-palette>{paletteCSS(palette)}</style>
    <section id="contact" className="contact-section" aria-labelledby="case-contact-title"><div className="section-shell">
      <div className="contact-layout">
        <div>
          <span className="contact-availability"><span className="availability-dot" aria-hidden="true" />Available for career opportunities &amp; collaborations</span>
          <h2 id="case-contact-title">{renderContactTitle(values.contactTitle)}</h2>
        </div>
        <div>
          {values.contactBody&&<p>{values.contactBody}</p>}
          <div className="actions">
            <a className="button button-dark" href={values.whatsapp} target="_blank" rel="noopener noreferrer">{values.contactButton}<MessageCircle className="icon" aria-hidden="true" /></a>
            {cv.email&&<CopyEmailButton email={cv.email}/>}
          </div>
        </div>
      </div>
      <div className="contact-bottom">{values.footerSignature?<span>{values.footerSignature}</span>:<small className="contact-location">Surabaya, Indonesia · Open for career &amp; collaboration</small>}<div className="social-links">
        {values.instagram && <a className="social-icon" data-social="instagram" href={values.instagram} aria-label={values.instagramLabel || 'Instagram'} title="Instagram" target="_blank" rel="noopener noreferrer"><Instagram className="icon" aria-hidden="true" /></a>}
        {values.linkedin && <a className="social-icon" data-social="linkedin" href={values.linkedin} aria-label="LinkedIn R. Gading Utama" title="LinkedIn" target="_blank" rel="noopener noreferrer"><Linkedin className="icon" aria-hidden="true" /></a>}
        {cv.email && <a className="social-icon" data-social="email" href={`mailto:${cv.email}`} aria-label="Email Gading" title="Email Gading"><Mail className="icon" aria-hidden="true" /></a>}
      </div></div>
    </div></section>
    <footer className="site-footer section-shell"><p>© {new Date().getFullYear()} {values.footerName}</p><a href="#case-top">Back to top <ArrowUp className="icon" aria-hidden="true" /></a></footer>
  </>;
}
