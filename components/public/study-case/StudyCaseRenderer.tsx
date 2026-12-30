import React from 'react';
import Image from 'next/image';
import { CaseImage } from './CaseImage';
import { ExternalLink } from 'lucide-react';
import {
  ContentBlock,
  GalleryBlockContent,
  HeadingBlockContent,
  ImageBlockContent,
  ListBlockContent,
  LinkBlockContent,
  MetricsBlockContent,
  ParagraphBlockContent,
  QuoteBlockContent,
  VideoBlockContent,
} from '@/types/portfolio';
import { MetricsBlock } from './MetricsBlock';

export function StudyCaseRenderer({ blocks }: { blocks: ContentBlock[] }) {
  if (!blocks || blocks.length === 0) return null;

  return (
    <div className="study-case-blocks flex flex-col gap-2">
      {blocks.map((block, index) => {
        const { block_type, content_json } = block;
        const content = content_json || {};

        switch (block_type) {
          case 'heading': {
            const heading = content as HeadingBlockContent;
            const level = heading.level || 2;
            if (level === 3) {
              return (
                <h3
                  key={block.id || index}
                  className="text-xl sm:text-2xl font-bold tracking-[-0.03em] text-[var(--ink)] mt-8 mb-3 leading-snug"
                >
                  {heading.text}
                </h3>
              );
            }
            return (
              <h2
                key={block.id || index}
                className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-[-0.04em] text-[var(--ink)] mt-12 mb-4 leading-tight"
              >
                {heading.text}
              </h2>
            );
          }

          case 'paragraph': {
            const paragraph = content as ParagraphBlockContent;
            return (
              <p
                key={block.id || index}
                lang="id"
                className="case-copy mb-7 max-w-3xl text-base leading-[1.85] text-[var(--secondary)] sm:text-lg"
              >
                {paragraph.text}
              </p>
            );
          }

          case 'image': {
            const image = content as ImageBlockContent;
            if (!image.url) return null;
            const widthMode = image.width_mode || 'standard';
            if(image.url==='/assets/work/meta-report-macbooks.webp' && ['meta-trend','meta-batch'].includes(image.focus||''))return <figure key={block.id||index} className="case-visual case-evidence my-10">
              <div className={`case-evidence-frame ${image.focus}`}><Image src={image.url} alt={image.alt} width={1448} height={1086} sizes="(max-width: 767px) 200vw, 1600px"/></div>
              {image.caption&&<figcaption lang="id">{image.caption}</figcaption>}
            </figure>;
            return (
              <figure
                key={block.id || index}
                className={`case-visual my-10 ${widthMode !== 'standard' ? 'case-visual--wide' : ''}`}
              >
                <div className="case-inline-image">
                  <CaseImage
                    src={image.url}
                    alt={image.alt || 'Project visual'}
                    width={1200}
                    height={800}
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 92vw, 1280px"
                    className="case-detail-image"
                  />
                </div>
                {image.caption && (
                  <figcaption lang="id" className="mt-3 max-w-2xl text-xs leading-relaxed text-[var(--secondary)]">
                    {image.caption}
                  </figcaption>
                )}
              </figure>
            );
          }

          case 'metrics': {
            return (
              <MetricsBlock
                key={block.id || index}
                content={content as MetricsBlockContent}
              />
            );
          }

          case 'quote': {
            const quote = content as QuoteBlockContent;
            return (
              <blockquote
                key={block.id || index}
                className="rounded-[24px] p-6 sm:p-8 my-8 bg-[var(--surface)] border border-[var(--line)] border-l-2 border-l-[var(--accent)]"
              >
                <p className="text-lg sm:text-xl md:text-2xl italic font-medium leading-relaxed text-[var(--ink)]">
                  &ldquo;{quote.quote}&rdquo;
                </p>
                {quote.attribution && (
                  <cite className="block mt-4 text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--accent)] not-italic">
                    {quote.attribution} {quote.role ? `(${quote.role})` : ''}
                  </cite>
                )}
              </blockquote>
            );
          }

          case 'gallery': {
            const gallery = content as GalleryBlockContent;
            const images = gallery.images || [];
            return (
              <div
                key={block.id || index}
                className="case-gallery case-visual--wide my-12 grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {images.map((image, i) => (
                  <figure
                    key={`${image.url}-${i}`}
                    className={`group ${i === 0 && images.length > 2 ? 'sm:col-span-2' : ''}`}
                  >
                    <div className={`relative overflow-hidden rounded-[16px] bg-[var(--surface)] ${i === 0 && images.length > 2 ? 'aspect-[16/9]' : 'aspect-[4/3]'}`}>
                      <CaseImage
                        src={image.url}
                        alt={image.alt || `Project gallery image ${i + 1}`}
                        fill
                        sizes={i === 0 && images.length > 2 ? '100vw' : '(max-width: 768px) 100vw, 50vw'}
                        className="object-cover transition duration-500 group-hover:scale-[1.02]"
                      />
                    </div>
                    {image.caption && (
                      <figcaption lang="id" className="mt-2 text-xs leading-relaxed text-[var(--secondary)]">
                        {image.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            );
          }

          case 'video': {
            const video = content as VideoBlockContent;
            return (
              <figure key={block.id || index} className="case-visual--wide my-12">
                <div className="overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--surface)] sm:rounded-[24px]">
                  <div className="relative aspect-[16/9] overflow-hidden bg-[var(--surface)]">
                    <video
                      controls
                      muted
                      playsInline
                      poster={video.poster}
                      preload="none"
                      className="h-full w-full object-cover"
                    >
                      <source src={video.url} type={/\.webm(?:\?|$)/i.test(video.url)?'video/webm':'video/mp4'} />
                    </video>
                  </div>
                </div>
                {video.caption && (
                  <figcaption lang="id" className="mt-3 max-w-2xl text-xs leading-relaxed text-[var(--secondary)]">
                    {video.caption}
                  </figcaption>
                )}
              </figure>
            );
          }

          case 'list': {
            const list = content as ListBlockContent;
            const items = list.items || [];
            const ListTag=list.ordered?'ol':'ul';
            return (
              <ListTag key={block.id || index} lang="id" className="space-y-3 my-6 pl-1">
                {items.map((item: string, i: number) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-base sm:text-lg text-[var(--secondary)] leading-relaxed"
                  >
                    {list.ordered?<span aria-hidden="true">{i+1}.</span>:<span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] mt-2.5 shrink-0" />}
                    <span>{item}</span>
                  </li>
                ))}
              </ListTag>
            );
          }

          case 'divider': {
            return (
              <div aria-hidden="true"
                key={block.id || index}
                className="case-section-break"
              />
            );
          }

          case 'link': {
            const link = content as LinkBlockContent;
            return (
              <div key={block.id || index} className="my-6">
                <a
                  href={link.url}
                  target={link.target || '_blank'}
                  rel={link.target === '_self' ? undefined : 'noopener noreferrer'}
                  className="button button-outline"
                >
                  <span>{link.label || 'Open link'}</span>
                  <ExternalLink className="icon" aria-hidden="true" />
                </a>
              </div>
            );
          }

          default:
            return null;
        }
      })}
    </div>
  );
}
