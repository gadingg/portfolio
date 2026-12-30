import Link from 'next/link';
import { CaseAppActions } from '@/components/public/study-case/CaseAppActions';
import {CaseMotion} from '@/components/public/study-case/CaseMotion';
import {caseMotion} from '@/lib/case-motion';
import { CaseResults } from '@/components/public/study-case/CaseResults';
import { CaseTour } from '@/components/public/study-case/CaseTour';
import { caseOutcomes, caseTour, withoutRepeatedHeading } from '@/lib/case-story';
import { CaseMoment } from '@/components/public/study-case/CaseMoment';
import { caseMoment, splitAround } from '@/lib/case-moment';
import '@/components/public/study-case/case-story.css';
import '@/components/public/study-case/case-moment.css';
import React from 'react';
import { CaseOverview } from '@/components/public/study-case/CaseOverview';
import { editorialCaseLayout } from '@/lib/case-layout';
import { VisualLayout } from '@/components/public/VisualLayout';
import { notFound,permanentRedirect } from 'next/navigation';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import type { ContentBlock, MetricsBlockContent } from '@/types/portfolio';
import {
  getProjectNavigation,
  getPublishedProjectBySlug,
  getPublishedProjects,
} from '@/lib/db/public-projects';
import { StudyCaseHeader } from '@/components/public/study-case/StudyCaseHeader';
import { StudyCaseRenderer } from '@/components/public/study-case/StudyCaseRenderer';
import { NextProjectNav } from '@/components/public/study-case/NextProjectNav';
import { AuraFooter } from '@/components/public/study-case/AuraFooter';
import { ProjectArtwork } from '@/components/public/study-case/ProjectArtwork';
import { projectPresentations, shouldUseBriefArtwork } from '@/lib/project-presentation';

export const revalidate = 60;
export const maxDuration = 15;

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map(({slug}) => ({slug}));
}

function paragraphAfterHeading(blocks: ContentBlock[], headingPattern: RegExp) {
  const headingIndex = blocks.findIndex((block) => {
    if (block.block_type !== 'heading') return false;
    const content = block.content_json as { text?: string };
    return headingPattern.test(content.text || '');
  });

  if (headingIndex < 0) return null;
  const paragraph = blocks.slice(headingIndex + 1).find((block) => block.block_type === 'paragraph');
  return paragraph ? (paragraph.content_json as { text?: string }).text || null : null;
}

function projectOutcome(blocks: ContentBlock[]) {
  const metrics = blocks.find((block) => block.block_type === 'metrics');
  if (!metrics) return null;
  const items = (metrics.content_json as MetricsBlockContent).items || [];
  return items.slice(0, 2).map((item) => `${item.value} ${item.label}`).join(' · ');
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return {
    title: `${project.title} · Gading Utama`,
    description: project.description,
    alternates:{canonical:`/work/${project.slug}`},
    openGraph: {
      title: `${project.title} · Case Study`,
      description: project.description,
      images: !project.cover_image_url||shouldUseBriefArtwork(project) ? (project.slug === 'listinghub' ? [{ url: '/assets/work/listing-hub.jpg', alt: project.title }] : []) : [
        {
          url: project.cover_image_url,
          width: 1200,
          height: 630,
          alt: project.title,
        },
      ],
    },
  };
}

export default async function StudyCasePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const projects = await getPublishedProjects();
  const project = projects.find(item=>item.slug===slug||item.cmsWork?.aliases?.includes(slug));

  if (!project) {
    notFound();
  }
  if(project.slug!==slug)permanentRedirect(`/work/${project.slug}`);

  const { nextProject } = getProjectNavigation(projects, slug, project.category);
  const blocks = (project.blocks || []) as ContentBlock[];
  const presentation = project.cmsWork?.caseStudy;
  const problem = presentation?.problem || paragraphAfterHeading(blocks, /challenge|problem|brief/i) || project.description;
  const approach = presentation?.solution || paragraphAfterHeading(blocks, /solution|approach|system|execution|architecture/i)
    || project.subtitle
    || '';
  const outcome = presentation?.impact || projectOutcome(blocks) || '';

  if(presentation?.layout){
    const layout=editorialCaseLayout(presentation.layout, presentation, true);
    const body=(
      <>
        <div className="case-editorial"><VisualLayout layout={layout}/></div>
        <CaseMotion motion={caseMotion(presentation)} portal/>
        <div className="section-shell case-narrative mx-auto max-w-3xl"><NextProjectNav nextProject={nextProject}/></div>
      </>
    );
    return <div className="showcase" id="case-top">
      <StudyCaseHeader projectTitle={project.title}/>
      {/<main\b/i.test(layout.html)?body:<main id="main-content" tabIndex={-1}>{body}</main>}
      <AuraFooter/>
    </div>;
  }

  const hasOverview = Boolean(problem || approach || outcome);
  const firstBlockHeading = blocks[0]?.block_type === 'heading'
    ? ((blocks[0].content_json as { text?: string })?.text || '').trim()
    : '';
  const storyBlocks = hasOverview && /^(project\s*overview|overview)$/i.test(firstBlockHeading)
    ? blocks.slice(1)
    : blocks;
  const outcomes = presentation ? caseOutcomes(presentation) : null;
  const tour = presentation ? caseTour(presentation) : null;
  const moment = presentation ? caseMoment(presentation) : null;
  // A tour of the same screens as the walkthrough video takes its place.
  const motion = presentation && !tour?.replacesVideo ? caseMotion(presentation) : null;
  const shownElsewhere = new Set([...(outcomes?.usedBlocks || []), ...(tour?.usedBlocks || [])]);
  const narrativeBlocks = withoutRepeatedHeading(storyBlocks.filter((block) => !shownElsewhere.has(block.id)), motion?.title);
  const [before, after] = splitAround(narrativeBlocks, moment);
  const wideEnding = Boolean(tour || moment);

  return (
    <div className="showcase" id="case-top">
      <StudyCaseHeader projectTitle={project.title} />

      <main id="main-content" tabIndex={-1} className="case-page">
        <article className="section-shell">
          <Link
            href="/#work"
            className="text-link case-back"
          >
            <ArrowLeft className="icon" aria-hidden="true" /> Back to portfolio
          </Link>

          <header className="case-intro">
            <div>
              <h1>
                {project.title}
              </h1>
              {project.subtitle && (
                <p lang="id">
                  {project.subtitle}
                </p>
              )}
            </div>

            {presentation&&<CaseAppActions study={presentation}/>}
          </header>

          <figure className="case-cover-art">
            <ProjectArtwork project={project} priority />
            {project.cover_image_url === '/assets/work/listing-hub-device-mockup.webp' && (
              <figcaption className="case-cover-credit">
                3D model{' '}
                <a href="https://sketchfab.com/3d-models/iphone-17-pro-max-87fc1df741384124a8ce0226d2b2058d" target="_blank" rel="noopener noreferrer">
                  iPhone 17 Pro Max by MajdyModels
                </a>
                {' · '}
                <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>
                {' · Screen and finish customized'}
              </figcaption>
            )}
          </figure>
          {outcomes && <CaseResults outcomes={outcomes} />}
          <CaseOverview problem={problem} approach={approach} outcome={outcome}/>

          <CaseMotion motion={motion}/>
          {tour && <CaseTour tour={tour} />}

          <div className="case-narrative mx-auto mt-12 max-w-3xl">
            {before.length > 0 && <StudyCaseRenderer blocks={before} />}
            {!wideEnding && <NextProjectNav nextProject={nextProject} />}
          </div>
          {moment && <CaseMoment moment={moment} />}
          {after.length > 0 && <div className="case-narrative mx-auto mt-12 max-w-3xl"><StudyCaseRenderer blocks={after} /></div>}
          {wideEnding && <NextProjectNav nextProject={nextProject} feature />}
        </article>
      </main>

      <AuraFooter />
    </div>
  );
}
