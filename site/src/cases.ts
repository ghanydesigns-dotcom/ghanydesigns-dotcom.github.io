// The lead projects of the new site. Facts and case text come from data/posts.json (see posts.ts);
// this file only holds what that file has no place for: the one-line idea, the intro and the page layout.
import type { ImageMetadata } from 'astro';
import type { Story } from './posts';

export type Block =
  | { type: 'image'; src: string; alt: string; caption?: string }
  | { type: 'row'; images: { src: string; alt: string }[]; caption?: string; whole?: boolean } // whole: no square crop
  | { type: 'reels'; ids: string[]; caption?: string } // videos of the post, by Drive id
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
    slug: 'nexus-pavilion', post: 'dubai-municipality-wetex-2025-2026',
    idea: 'A logo you can walk into.',
    intro: 'A 3D exhibition stand concept for Dubai Municipality at WETEX 2025. The arrow of the logo becomes the floor plan, and visitors start the journey at its tip.',
    cover: 'wetex/hero', coverAlt: 'Exhibition stand with a glowing blue canopy ring around a green map of the UAE',
    blocks: [
      { type: 'image', src: 'wetex/plan', alt: 'The stand from above, shaped like the Dubai Municipality arrow', caption: 'From above, the stand draws the arrow of the logo.' },
      { type: 'image', src: 'wetex/front', alt: 'Front view with the light column, reception desks and canopy' },
      { type: 'image', src: 'wetex/inside', alt: 'Start the Journey written on the illuminated floor around the light column', caption: 'Start the Journey: the floor lights the way in.' },
      { type: 'image', src: 'wetex/side', alt: 'Side view with the seating area and the canopy screen' },
      { type: 'row', whole: true, images: [
        { src: 'wetex/corner', alt: 'The stand from the back corner' }, { src: 'wetex/back', alt: 'Meeting area with the UAE map outline on the wall' },
      ] },
    ],
  },
  {
    slug: 'nusuk', post: 'nusuk-nusuk-billboards-2023',
    idea: 'Longing for the journey.',
    intro: 'An outdoor campaign for Nusuk that follows people on the way to Umrah, from the airport and the metro to the phone in their hand.',
    cover: 'nusuk/key', coverAlt: 'Three men above the Kaaba at dusk with the Nusuk logo and an Arabic headline',
    blocks: [
      { type: 'image', src: 'nusuk/building', alt: 'The key visual on the side of a building' },
      { type: 'image', src: 'nusuk/airport', alt: 'Banner below the departure boards in an airport', caption: 'At the airport.' },
      { type: 'image', src: 'nusuk/metro', alt: 'Poster beside a metro escalator', caption: 'In the metro.' },
      { type: 'row', images: [
        { src: 'nusuk/street', alt: 'Street display with the vertical key visual' }, { src: 'nusuk/phone', alt: 'The key visual on a phone held in a hand' },
      ] },
      { type: 'image', src: 'nusuk/faith', alt: 'Billboard of a man praying in a mosque with the line Five to Fulfill your Faith' },
      { type: 'image', src: 'nusuk/embrace', alt: 'Billboard of open hands in prayer with the line Five to Embrace', caption: 'A second route, built around the number five.' },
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
    slug: 'emea-hub', post: 'emea-hub-emea-hub-company-profile-2025',
    idea: 'One arch. Three businesses.',
    intro: 'A company profile for EMEA Hub. One curve from the logo runs through every spread, and colour tells the three businesses apart: black, gold and red.',
    cover: 'emea/egypt', coverAlt: 'Spread with the pyramids of Egypt and the Trojan horse of Türkiye on white and gold',
    blocks: [
      { type: 'image', src: 'emea/cover', alt: 'Black cover with the EMEA Hub logo', caption: 'Black for consulting.' },
      { type: 'image', src: 'emea/about', alt: 'About us spread with a plane flying out of a cloud' },
      { type: 'image', src: 'emea/vision', alt: 'Vision and mission spread divided by the curve of the logo' },
      { type: 'image', src: 'emea/pass', alt: 'About Pass spread with a hand holding a branded passport', caption: 'Gold for the citizenship pass.' },
      { type: 'image', src: 'emea/malta', alt: 'Malta and Hungary spread' },
      { type: 'image', src: 'emea/greece', alt: 'Greece and Portugal spread' },
      { type: 'image', src: 'emea/trading', alt: 'About Trading spread in red', caption: 'Red for trading.' },
    ],
  },
  {
    slug: 'air-arabia', post: 'air-arabia-air-arabia-social-media-2022',
    idea: 'Snap it. Send it. Fly.',
    intro: 'Arabic social posts for Air Arabia. The smile of the logo becomes a flight path that links people, cities and offers.',
    cover: 'air/travel', coverAlt: 'Three football fans in black and white above a white smile on a red background',
    blocks: [
      { type: 'image', src: 'air/posts', alt: 'Two posts of the football campaign' },
      { type: 'image', src: 'air/app', alt: 'A plane flying out of a phone with the Air Arabia app', caption: 'Book your ticket in one step.' },
      { type: 'image', src: 'air/srilanka', alt: 'Sri Lanka posts with a hiker in front of a waterfall', caption: 'Sri Lanka: adventures without limits.' },
      { type: 'image', src: 'air/sharm', alt: 'Alexandria to Sharm El-Sheikh posts joined by the smile', caption: 'Alexandria to Sharm El-Sheikh, joined by the smile.' },
      { type: 'image', src: 'air/milan', alt: 'Milan Bergamo posts with a couple crossing the street and riding a scooter' },
    ],
  },
  {
    slug: 'world-class', post: 'university-of-liverpool-university-of-liverpool-social-media',
    idea: 'It starts with curiosity.',
    intro: 'A student recruitment campaign for the University of London. One sentence unfolds from post to post and ends in a world-class state of mind.',
    cover: 'london/cover', coverAlt: 'Outdoor display with students in a yellow and red grid around the line A World-Class State of Mind',
    blocks: [
      { type: 'row', whole: true, caption: 'One sentence, four posts.', images: [
        { src: 'london/curiosity', alt: 'It starts with Curiosity' }, { src: 'london/discipline', alt: 'It grows with Discipline' },
        { src: 'london/perspective', alt: 'It evolves with Perspective' }, { src: 'london/mindset', alt: 'And it leads to a Global Mindset' },
      ] },
      { type: 'image', src: 'london/outdoor', alt: 'Street display with six students and the campaign line' },
      { type: 'row', whole: true, images: [
        { src: 'london/home', alt: 'Home to a World-Class State of Mind' }, { src: 'london/beyond', alt: 'Born to Go Beyond' },
      ] },
      { type: 'reels', ids: ['1fDucU5aRvQIgZSg2oitQG_RE_IM1nGcw'], caption: 'The campaign in motion.' },
    ],
  },
  {
    slug: 'odds-mart', post: 'odd-s-mart-odd-s-mart-branding-proposal-2020',
    idea: 'Why being even?',
    intro: 'A brand proposal for a supermarket called Odd’s Mart. A circle and two strokes make the sign, then scatter into a pattern for every bag and label.',
    cover: 'odd/sign', coverAlt: 'Odd’s Mart sign on a dark shopfront',
    blocks: [
      { type: 'story', key: '3384d5103346003' },
      { type: 'image', src: 'odd/logo', alt: 'Horizontal, vertical, type-only and sign versions of the logo' },
      { type: 'image', src: 'odd/bag', alt: 'Paper shopping bag with the circle and stroke pattern' },
      { type: 'image', src: 'odd/bread', alt: 'Bread sleeves with the pattern' },
      { type: 'image', src: 'odd/fish', alt: 'Fish tray with a black label', caption: 'One label system for the fresh counters.' },
      { type: 'image', src: 'odd/chicken', alt: 'Chicken tray with a black label' },
      { type: 'image', src: 'odd/steak', alt: 'Steak tray with a black label' },
      { type: 'image', src: 'odd/salad', alt: 'Salad bowl with a black label' },
    ],
  },
  {
    slug: 'united-against-stigma', post: 'lundbeck-lundbeck-wfmh-2024',
    idea: 'Words have power.',
    intro: 'A campaign kit for Lundbeck and World Mental Health Day. Halves that meet to form circles carry the message onto things people wear, hold and share.',
    cover: 'stigma/balloons', coverAlt: 'Two balloons with the lines United Against Stigma and Words Have Power',
    blocks: [
      { type: 'image', src: 'stigma/pins', alt: 'Pins with the lines Words Have Power and Break Down the Stereotypes' },
      { type: 'image', src: 'stigma/scarf', alt: 'Woollen scarf with the campaign pattern and green fringe' },
      { type: 'row', images: [
        { src: 'stigma/notebook-1', alt: 'Notebook with the line United Against Stigma' }, { src: 'stigma/notebook-2', alt: 'Notebook with the line Break Down the Stereotypes' },
      ] },
      { type: 'image', src: 'stigma/pen', alt: 'Pen with the campaign pattern' },
      { type: 'image', src: 'stigma/rollup', alt: 'Two roll-up banners with the line United Against Stigma' },
    ],
  },
  {
    slug: 'celixi', post: 'cosmetics-campaigns-cosmetics-campaigns-social-media-2025',
    idea: 'Made to stop the scroll.',
    intro: 'Social content for Celixi hair and skin care: offer posts, product reels and videos in the voice of real users.',
    cover: 'celixi/cover', coverAlt: 'Two women holding Celixi bottles beside a Buy 4 Get 3 Free offer',
    blocks: [
      { type: 'row', whole: true, caption: 'Offer posts. Purple for hair, green for skin.', images: [
        { src: 'celixi/offer-1', alt: 'Buy 4 get 3 free' }, { src: 'celixi/offer-2', alt: 'Buy 3 get 2 free' },
        { src: 'celixi/offer-3', alt: 'Buy 2 get 1 free' }, { src: 'celixi/offer-4', alt: 'Buy 1 get 1 free' },
      ] },
      { type: 'reels', caption: 'Product reels.', ids: ['1BozGmlKb0ZvI-45InKLm18MEBZqHAcTa', '1RZpqji4YXa_-P6Qwg00LQHN_QlD1pTZY', '1VZ96DKB8uwoIwiVk6csjudKXEGX8NAhM', '1OMDtLm0Lgwx7NsiDkWPIxAGy4FQZ8fFe'] },
      { type: 'reels', caption: 'User-style videos.', ids: ['1SuO84uwUHsUYLFV5cGzldZNSd-qg7EUb', '1UdkPHr3-0Ic-JdUKqaZYlQP4eiGrtI5K', '1BkeEQ7cKK_d8LReFIu4YfWUQ0ZWYl7VX', '1fiRaCbwlx6ybDzCRVlR8QKfNfq_44BTN'] },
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
];
