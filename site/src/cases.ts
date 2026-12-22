// The lead projects of the new site. Facts and case text come from data/posts.json (see posts.ts);
// this file only holds what that file has no place for: the one-line idea, the intro and the page layout.
import type { ImageMetadata } from 'astro';
import type { Story } from './posts';

export type Block =
  | { type: 'image'; src: string; alt: string; caption?: string }
  | { type: 'row'; images: { src: string; alt: string }[]; caption?: string }
  | { type: 'compare'; before: string; after: string; alt: string; caption?: string }
  | { type: 'video'; src: string; poster: string; alt: string; caption?: string }
  | { type: 'story'; key: string; title?: string; override?: Partial<Story> };

export type Case = { slug: string; post: string; idea: string; intro: string; cover: string; coverAlt: string; blocks: Block[] };

const files = import.meta.glob<{ default: ImageMetadata }>('./assets/cases/**/*.webp', { eager: true });
export function img(path: string): ImageMetadata {
  const f = files[`./assets/cases/${path}.webp`];
  if (!f) throw new Error(`Missing image: ${path}`);
  return f.default;
}

export const cases: Case[] = [
  {
    slug: 'aaa', post: 'amgen-aaa-aspire-accelerate-achieve-2026',
    idea: 'Three archetypes. One team.',
    intro: 'A campaign for Amgen that turns a business philosophy into three characters: Aspire, Accelerate and Achieve.',
    cover: 'aaa/together', coverAlt: 'Three glowing mythological figures standing together on a rocky shore at sunrise',
    blocks: [
      { type: 'story', key: '218b6e255033507' },
      { type: 'image', src: 'aaa/aspire', alt: 'A luminous blue figure rising above the sea with the line I see what’s next' },
      { type: 'story', key: '39b183255033507', title: 'Aspire' },
      { type: 'image', src: 'aaa/accelerate', alt: 'A molten figure throwing a punch that bursts into sparks with the line I move now' },
      { type: 'story', key: 'f2ff35255033507', title: 'Accelerate' },
      { type: 'image', src: 'aaa/achieve', alt: 'A golden armoured figure holding a round shield with the line I lock the win' },
      { type: 'story', key: '034b12255033507', title: 'Achieve' },
    ],
  },
  {
    slug: 'haier', post: 'haier-haier-photo-manipulation-2022',
    idea: 'Ordinary rooms. Extraordinary evenings.',
    intro: 'Photo compositing for Haier. Each scene starts as an ordinary room and is rebuilt, layer by layer, into a world.',
    cover: 'haier/imagination', coverAlt: 'A man in a lounge chair watching a neon city glow through his window and screen',
    blocks: [
      { type: 'story', key: '9bfbdb153447241' },
      { type: 'video', src: 'media/haier-build.mp4', poster: 'haier/imagination-before', alt: 'The scene built step by step from the original room to the final image', caption: 'Every step, from the first photo to the final image.' },
      { type: 'compare', before: 'haier/living-before', after: 'haier/living', alt: 'Living Innovation', caption: 'Living Innovation. Drag to compare.' },
      { type: 'compare', before: 'haier/paradise-before', after: 'haier/paradise', alt: 'Your Smart Paradise', caption: 'Your Smart Paradise. Drag to compare.' },
      { type: 'row', caption: 'Social posts for the air conditioner range.', images: [
        { src: 'haier/heat', alt: 'The Heat Fighter social post' }, { src: 'haier/quiet', alt: 'Smart cool and super quiet social post' },
        { src: 'haier/diverse', alt: 'We are living in a diverse and unconventional time social post' }, { src: 'haier/innovate', alt: 'To innovate beyond products and solutions social post' },
      ] },
    ],
  },
  {
    slug: 'care-hub', post: 'care-hub-brand-manual-2022',
    idea: 'A hospital that finds you at home.',
    intro: 'The brand manual for Care Hub, from the meaning of the logo to billboards on the road.',
    cover: 'care/cover', coverAlt: 'Care Hub brand manual cover with a nurse, a patient in an armchair and a doctor',
    blocks: [
      // The artwork says "the first home hospital in Egypt"; the shared case text calls it a hospital group.
      { type: 'story', key: '8858df137366007', override: { concept: 'A 2021 brand manual for Care Hub, a home hospital in Egypt, covering the brand, identity, typography and applications.' } },
      { type: 'image', src: 'care/meaning', alt: 'Logo meaning page', caption: 'The logo is a location tag: care that comes to where you are.' },
      { type: 'image', src: 'care/versions', alt: 'Logo versions on navy, turquoise, grey and white' },
      { type: 'image', src: 'care/colour', alt: 'Brand colour system page' },
      { type: 'image', src: 'care/icons', alt: 'Brand iconography page' },
      { type: 'image', src: 'care/envelope', alt: 'Branded envelope' },
      { type: 'image', src: 'care/digital', alt: 'Social media posts on a phone' },
      { type: 'image', src: 'care/billboard', alt: 'Two roadside billboards, one grey and one navy', caption: 'One system, from a phone screen to the roadside.' },
    ],
  },
  {
    slug: 'spell-of-clarity', post: 'telfast-spell-of-clarity-telfast-key-visual-2026',
    idea: 'It’s a No brainer.',
    intro: 'A wizard character turns allergy fog into clarity for Telfast, carried from sketch to key visual, characters, giveaways and booth.',
    cover: 'spell/final', coverAlt: 'A one-eyed wizard character casting a glowing ring of light that keeps ghosts away',
    blocks: [
      { type: 'compare', before: 'spell/sketch', after: 'spell/final', alt: 'Spell of Clarity', caption: 'Pencil to final art. Drag to compare.' },
      { type: 'image', src: 'spell/line', alt: 'Construction line drawing of the scene', caption: 'The composition, worked out in line.' },
      { type: 'row', caption: 'The cast.', images: [
        { src: 'spell/family', alt: 'Six brain-cell characters in a line-up' }, { src: 'spell/lab', alt: 'Three characters reading a map in a workshop' },
      ] },
      { type: 'image', src: 'spell/wizard', alt: 'The wizard character with his wand raised' },
      { type: 'image', src: 'spell/ghost', alt: 'An allergy ghost carrying a dandelion' },
      { type: 'row', caption: 'Giveaways.', images: [
        { src: 'spell/bottle', alt: 'Water bottle' }, { src: 'spell/notebook', alt: 'Notebook' },
      ] },
      { type: 'image', src: 'spell/stage', alt: 'Event stage with the key visual as backdrop', caption: 'The stage.' },
      { type: 'image', src: 'spell/booth', alt: 'Circular exhibition booth' },
    ],
  },
];
