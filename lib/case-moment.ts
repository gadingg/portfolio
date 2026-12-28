import type { StoryBlock } from './case-story';

export type MomentKind = 'frame' | 'shirts' | 'teams' | 'match';
export type CaseMoment = { kind: MomentKind; title: string; body: string; usedBlocks: string[]; anchor: string };

const plain = (value: unknown) => String(value ?? '').replace(/\s+/g, ' ').trim();

// `replaces` names the still image that the interactive version shows better.
const moments: Record<string, { kind: MomentKind; heading: string; replaces?: RegExp }> = {
  twibbon: { kind: 'frame', heading: 'Framing the shot', replaces: /\/twibbon\/[\w-]*detail\.webp$/ },
  'mockup-studio': { kind: 'shirts', heading: 'One design, eight colors', replaces: /\/mockup-studio\/[\w-]*compare\.webp$/ },
  spin: { kind: 'teams', heading: 'Make room for four teams.' },
  sporty: { kind: 'match', heading: 'Two phones. One match.' },
};

/** Returns null when the published chapter was renamed or removed, so the regular blocks take over. */
export function caseMoment(study: { slug: string; blocks: StoryBlock[] }): CaseMoment | null {
  const moment = Object.hasOwn(moments, study.slug) ? moments[study.slug] : null;
  if (!moment) return null;
  const index = study.blocks.findIndex(block => block.block_type === 'heading' && plain(block.content_json.text) === moment.heading);
  const title = study.blocks[index], body = study.blocks[index + 1], image = study.blocks[index + 2];
  if (index < 0 || body?.block_type !== 'paragraph') return null;
  const usedBlocks = [title.id, body.id];
  if (moment.replaces && image?.block_type === 'image' && moment.replaces.test(String(image.content_json.url))) usedBlocks.push(image.id);
  return { kind: moment.kind, title: plain(title.content_json.text), body: String(body.content_json.text), usedBlocks, anchor: title.id };
}

/** Splits the remaining chapters around the moment so the story keeps its published order. */
export function splitAround<T extends { id: string }>(blocks: T[], moment: CaseMoment | null): [T[], T[]] {
  if (!moment) return [blocks, []];
  const at = blocks.findIndex(({ id }) => id === moment.anchor);
  const rest = (part: T[]) => part.filter(({ id }) => !moment.usedBlocks.includes(id));
  return at < 0 ? [blocks, []] : [rest(blocks.slice(0, at)), rest(blocks.slice(at))];
}

export type Team = { name: string; color: string };
export const teams: Team[] = [
  { name: 'Oren', color: '#f58a3c' }, { name: 'Hijau', color: '#4cb873' }, { name: 'Coklat', color: '#a87852' }, { name: 'Pink', color: '#f07fae' },
];
export const participants = Array.from('ABCDEFGHIJKL', letter => `Peserta ${letter}`);

/** Order decides the team: every fourth name lands in the same one, so teams stay even. */
export function shuffled<T>(items: T[], random: () => number = Math.random): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export const clock = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
