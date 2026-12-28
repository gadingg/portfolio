'use client';
import { useEffect, useRef } from 'react';
import type { CaseOutcomes, CaseResult } from '@/lib/case-story';

function CountedValue({ result }: { result: CaseResult }) {
  const number = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = number.current;
    if (!node || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const started = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, Math.max(0, now - started) / 1100);
        node.textContent = String(Math.round(result.amount * (1 - (1 - progress) ** 4)));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: .6 });
    observer.observe(node);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); node.textContent = String(result.amount); };
  }, [result.amount]);
  return <>
    <span className="case-results-total">{result.prefix}{result.amount}{result.suffix}</span>
    <span aria-hidden="true">{result.prefix}<span ref={number}>{result.amount}</span>{result.suffix}</span>
  </>;
}

export function CaseResults({ outcomes }: { outcomes: CaseOutcomes }) {
  const { title, lead, supporting, note } = outcomes;
  return <section className="case-results" aria-labelledby="case-results-title">
    <h2 id="case-results-title">{title}</h2>
    <dl lang="id">
      <div className="case-results-lead"><dt>{lead.label}</dt><dd><CountedValue result={lead} /></dd></div>
      {supporting.map(result => <div key={result.label}><dt>{result.label}</dt><dd>{result.prefix}{result.amount}{result.suffix}</dd></div>)}
    </dl>
    {note && <p lang="id">{note}</p>}
  </section>;
}
