import type { CMSBlock } from './content-blocks';

export type StoryBlock = Pick<CMSBlock, 'id' | 'block_type' | 'content_json'>;
type Study = { slug: string; impact?: string; blocks: StoryBlock[] };

export type CaseResult = { prefix?: string; amount: number; suffix?: string; label: string };
export type CaseOutcomes = { title: string; lead: CaseResult; supporting: CaseResult[]; note: string; usedBlocks: string[] };

/** Centre of the visible region as a fraction of the image, plus zoom, inside a frame with the image's own ratio. */
export type Camera = { x: number; y: number; zoom: number };
export type TourImage = { src: string; width: number; height: number };
export type TourStep = { id: string; title: string; body: string; image: number; alt: string; wide: Camera; close: Camera };
export type CaseTour = { label: string; images: TourImage[]; steps: TourStep[]; usedBlocks: string[]; replacesVideo: boolean };

const plain = (value: unknown) => String(value ?? '').replace(/\s+/g, ' ').trim();
const sameText = (a: unknown, b: unknown) => plain(a).toLowerCase() === plain(b).toLowerCase();

export function withoutRepeatedHeading<T extends { block_type: string; content_json: object }>(blocks: T[], shownTitle?: string): T[] {
  const first = blocks[0];
  return shownTitle && first?.block_type === 'heading' && sameText((first.content_json as { text?: string }).text, shownTitle) ? blocks.slice(1) : blocks;
}

/**
 * Figures are shown only while the published copy still states them, so a CMS edit
 * can never leave an outdated number on the page.
 */
export function caseOutcomes(study: Study): CaseOutcomes | null {
  if (study.blocks.some(block => block.block_type === 'metrics')) return null;

  if (study.slug === 'metaads') {
    const index = study.blocks.findIndex(block => block.block_type === 'paragraph'
      && ['IDR 20M', '3 property closings', 'IDR 118M gross commission'].every(fact => plain(block.content_json.text).includes(fact)));
    if (index < 0) return null;
    const paragraph = study.blocks[index], heading = study.blocks[index - 1];
    const text = plain(paragraph.content_json.text);
    const note = text.slice(text.indexOf('. ') + 2);
    // The shared-contribution sentence is what keeps these numbers honest.
    if (!/kontribusi bersama/i.test(note)) return null;
    const titled = heading?.block_type === 'heading';
    return {
      title: titled ? plain(heading.content_json.text) : 'Campaign results',
      lead: { prefix: 'Rp', amount: 118, suffix: ' juta', label: 'komisi kotor' },
      supporting: [
        { amount: 3, label: 'closing properti' },
        { prefix: 'Rp', amount: 20, suffix: ' juta', label: 'budget Meta Ads yang dikelola' },
      ],
      note,
      usedBlocks: titled ? [heading.id, paragraph.id] : [paragraph.id],
    };
  }

  if (study.slug === 'twibbon') {
    const match = plain(study.impact).match(/^Peserta membuat (\d+) twibbon\.\s*(.*)$/i);
    if (!match) return null;
    return { title: 'Party results', lead: { amount: Number(match[1]), label: 'twibbon dibuat peserta' }, supporting: [], note: match[2], usedBlocks: [] };
  }
  return null;
}

const metaImages: TourImage[] = [
  { src: '/assets/work/meta-report-focus.webp', width: 1448, height: 1086 },
  { src: '/assets/work/meta-report-macbooks.webp', width: 1448, height: 1086 },
];
type Shot = Omit<TourStep, 'id' | 'title' | 'body'> & { heading: string };
const metaShots: Shot[] = [
  { heading: 'Manual reporting in Figma', image: 0, alt: 'Grafik Overview Iklan yang membandingkan hasil Meta Ads dan respons WhatsApp antar-batch.', wide: { x: .42, y: .72, zoom: 1.3 }, close: { x: .74, y: .75, zoom: 2 } },
  { heading: 'Campaign records', image: 1, alt: 'Panel Pilih Batch dengan periode campaign, hasil Meta, respons WhatsApp, dan konversi.', wide: { x: .746, y: .455, zoom: 2.2 }, close: { x: .69, y: .47, zoom: 3.4 } },
  { heading: 'Campaign and agent performance', image: 0, alt: 'Ringkasan anggaran terpakai, total impresi, dan respons WhatsApp di bawah menu Distribusi Leads dan Kinerja Agen.', wide: { x: .4, y: .39, zoom: 1.35 }, close: { x: .76, y: .4, zoom: 2.1 } },
  { heading: 'AI-assisted campaign review', image: 0, alt: 'Menu Konsultan AI di baris navigasi dashboard Rekap Meta Ads.', wide: { x: .76, y: .24, zoom: 2.1 }, close: { x: .8, y: .2, zoom: 2.6 } },
];

const mbgShots: Shot[] = [
  { heading: 'Agent activity and rewards', image: 0, alt: 'Tiga layar PROGRAM MBG: mekanisme poin, leaderboard, dan input poin.', wide: { x: .5, y: .5, zoom: 1 }, close: { x: .5, y: .5, zoom: 1 } },
  { heading: 'Points and program rules', image: 0, alt: 'Halaman Mekanisme Point dengan nilai poin untuk tiap aktivitas.', wide: { x: .18, y: .5, zoom: 2.5 }, close: { x: .18, y: .5, zoom: 2.6 } },
  { heading: 'Point history', image: 0, alt: 'Leaderboard bulanan dengan podium tiga besar dan tombol Detail Poin.', wide: { x: .5, y: .48, zoom: 1.9 }, close: { x: .5, y: .5, zoom: 2.1 } },
  { heading: 'Activity entry for admins', image: 0, alt: 'Form Input Poin dengan pilihan Input Cepat dan Input Bulk.', wide: { x: .82, y: .42, zoom: 2.5 }, close: { x: .82, y: .42, zoom: 2.6 } },
];

const tours: Record<string, { label: string; images: TourImage[]; shots: Shot[]; replacesVideo: boolean }> = {
  metaads: { label: 'Dashboard Rekap Meta Ads, bergeser ke bagian yang sedang dijelaskan.', images: metaImages, shots: metaShots, replacesVideo: true },
  mbg: { label: 'Tiga layar PROGRAM MBG, bergeser ke layar yang sedang dijelaskan.', images: [{ src: '/assets/work/mbg-mobile-showcase.webp', width: 1448, height: 1086 }], shots: mbgShots, replacesVideo: false },
};

/** Returns null when the published story no longer matches the shots, so the regular block layout takes over. */
export function caseTour(study: Study): CaseTour | null {
  const config = Object.hasOwn(tours, study.slug) ? tours[study.slug] : null;
  if (!config) return null;
  const steps: TourStep[] = [], usedBlocks: string[] = [];
  for (const { heading, ...shot } of config.shots) {
    const index = study.blocks.findIndex(block => block.block_type === 'heading' && sameText(block.content_json.text, heading));
    const title = study.blocks[index], body = study.blocks[index + 1];
    if (index < 0 || body?.block_type !== 'paragraph') return null;
    steps.push({ id: title.id, title: plain(title.content_json.text), body: String(body.content_json.text), ...shot });
    usedBlocks.push(title.id, body.id);
    const image = study.blocks[index + 2];
    if (image?.block_type === 'image' && config.images.some(({ src }) => src === image.content_json.url)) usedBlocks.push(image.id);
  }
  return { label: config.label, images: config.images, steps, usedBlocks, replacesVideo: config.replacesVideo };
}

/** Keeps the image covering the frame, whatever region was asked for. */
export function cameraTransform({ x, y, zoom }: Camera) {
  const offset = (centre: number) => Math.round(Math.min(0, Math.max(1 - zoom, .5 - centre * zoom)) * 10000) / 100;
  return { xPercent: offset(x), yPercent: offset(y), scale: zoom };
}
