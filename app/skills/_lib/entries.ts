import type { FaqRow } from '../../components/FaqRows'
import { STYLE_PICTURES, TILE_FILMS } from './media'

export type SkillPoint = { title?: string; body: string }

export type SkillEntry = {
  slug: string
  // The page, when it is not /skills/<slug>.
  path?: string
  name: string
  kind: 'Skill' | 'Plugin'
  // 'soon' draws the card with no install and no link: nothing that looks clickable.
  status: 'live' | 'soon'
  featured?: true
  hook: string
  body: string
  points: SkillPoint[]
  worksWith: string[]
  worksWithNote?: string
  // The models the skill gives its best results with, grouped by maker.
  bestWith?: { maker: 'claude' | 'gpt'; models: string[] }[]
  tryPrompt?: string
  requirements?: string
}

// Called whoosh before version 2.0. Its own page at /skills/video, not /skills/<slug>.
export const VIDEO: SkillEntry = {
  slug: 'aicanvas-video',
  path: '/skills/video',
  name: 'AI Canvas Video',
  kind: 'Skill',
  status: 'live',
  featured: true,
  hook: 'Describe it. Your agent makes the video.',
  body: 'Motion-graphics videos, written in code by your AI agent. Ask for a launch video, a product promo, an app demo, a reel or a looping video for your website. Your agent writes one film.js, checks its own frames and renders an mp4 on your machine.',
  // The skill's own path (SKILL.md, The path), in order.
  points: [
    {
      title: 'Asks what you want',
      body: 'First, what the video should show: your website, a product, a service or one component. Then which style, with five pictures, and how you want it: widescreen or portrait, and how long.',
    },
    {
      title: 'Reads your subject',
      body: 'Your agent reads your site, app or repo for the real words, the real numbers and how your product looks. The skill tells it never to invent a feature, a number or a customer.',
    },
    {
      title: 'Makes two pictures',
      body: 'Two ideas on one sheet, one sentence each, with the one it would make. Say 1 or 2, ask for a change, or ask for two new ones. No video is made before you choose.',
    },
    {
      title: 'Plans, then builds the hardest shot',
      body: 'It writes a short plan, second by second. It starts from the picture you picked, builds the shot the film depends on next and looks at it, then builds the rest.',
    },
    {
      title: 'Reviews its own frames',
      body: 'Contact sheets of every scene, 12-frame filmstrips of the fastest moves and the cuts, a check for text cut off or too small. It fixes what it sees and looks again.',
    },
    {
      title: 'Sends a draft, then the final',
      body: 'First a half-size draft, made fast so you can check it. Ask for changes as often as you like, and say if you want sound effects. Only after your yes does it render the final in HD or 4K at 60 fps.',
    },
  ],
  worksWith: ['Claude Code', 'Codex'],
  worksWithNote: 'and other agents that read SKILL.md',
  bestWith: [
    { maker: 'claude', models: ['Claude Opus', 'Claude Fable'] },
    { maker: 'gpt', models: ['GPT Astra', 'GPT Sol'] },
  ],
  tryPrompt: 'Make a 15 second launch video for my app. The site is example.com.',
  requirements:
    'Needs Node 20 or newer and ffmpeg.',
}

export const MEMORYHD: SkillEntry = {
  slug: 'memoryhd',
  name: 'memoryHD',
  kind: 'Plugin',
  status: 'soon',
  hook: 'Tell Claude once.',
  body: 'Not a design tool. memoryHD works on Claude Code itself: it keeps what you decide and brings it back the moment it matters, so you stop explaining twice and Claude stops repeating mistakes.',
  points: [
    { title: 'Writes its own notes', body: 'When a conversation settles something, Claude saves that one fact and tells you in a line.' },
    { title: 'Remembers on every message', body: 'Your words match a note, and it is in front of Claude before it answers, with its age.' },
    { title: 'Zero prompts', body: 'You never ask it to remember or look anything up. Plain files on your disk, no service.' },
    { title: 'A librarian built in', body: 'An agent that audits the notes, finds the stale and the duplicated, and cleans up with your OK.' },
  ],
  worksWith: ['Claude Code'],
}

// Its own page at /skills/icons, not /skills/<slug>.
export const ICONS: SkillEntry = {
  slug: 'aicanvas-icons',
  path: '/skills/icons',
  name: 'AI Canvas Icons',
  kind: 'Skill',
  status: 'live',
  hook: 'Ask for icons. Get ones that belong.',
  body: 'Your agent searches the 1,000+ library icons first. When one is missing, it builds it from library parts or draws a fresh one on the same 24-unit grid. You see every option at real size, light and dark, and only what you pick goes into your project, as React components or SVG files.',
  // The skill's own path (SKILL.md, How a request runs), in order.
  points: [
    {
      title: 'Finds what exists',
      body: 'It searches the library by name, meaning and parts. "Approved document" finds file-check, and a library icon is used as it is.',
    },
    {
      title: 'Builds from library parts',
      body: 'A file with a clock, a folder with a lock: it joins library parts the way the library already does, and never redraws a part that exists.',
    },
    {
      title: 'Draws what is new',
      body: 'For a picture the library does not have, it draws two options from scratch in the AI Canvas style, then looks at them again at 16 px and fixes what it sees.',
    },
    {
      title: 'Shows you one page',
      body: 'Every option at 16, 24 and 48 px, on light and dark, beside the library icons you are getting.',
    },
    {
      title: 'Adds only your pick',
      body: 'React components or SVG files, in your icons folder. It shows the plan first and never overwrites an icon you changed.',
    },
    {
      title: 'Remembers your choices',
      body: 'A small record in your project keeps what each icon means, so next time "expired" will not look like "pending".',
    },
  ],
  worksWith: ['Claude Code', 'Codex'],
  worksWithNote: 'and other agents that read SKILL.md',
  tryPrompt: 'I need icons for my document statuses: approved, rejected and pending.',
  requirements: 'Needs Node 20.3 or newer.',
}

export const ENTRIES: SkillEntry[] = [VIDEO, MEMORYHD]

// Chapter starts in seconds, read from the beat sheet in the launch film's treatment.md.
export const HERO_LENGTH = 39.5
export const HERO_CHAPTERS = [
  { label: 'Your product', at: 0 },
  { label: 'Two ideas', at: 9.9 },
  { label: 'Pick', at: 18.45 },
  { label: 'Draft to 4K', at: 22.35 },
  { label: '9:16', at: 30.65 },
  { label: 'Name', at: 34.8 },
]

// The five styles of references/styles.jpg, in its order. `film` is the example that stands for each.
export const STYLES = [
  { name: 'Studio', body: 'Your app up close, like a product shoot.', film: 'product-loop' },
  { name: 'Cinematic 3D', body: 'Real objects, real materials, real light.', film: 'tool-launch' },
  { name: 'Poster', body: 'A beautiful print that comes alive.', film: 'app-story' },
  { name: 'Kinetic', body: 'Big words, bold colour, cut to a beat.', film: 'social-ad' },
  { name: 'Character', body: 'A 3D character built from scratch. Takes longer.', film: 'launch-film' },
].map((s, i) => ({
  ...s,
  picture: STYLE_PICTURES[i],
  film: TILE_FILMS.find((f) => f.id === s.film)!,
  request: `Use the AI Canvas Video skill. Make a video for this project in the ${s.name} style.`,
}))

export type WorkWay = { id: 'ideas' | 'loved' | 'reference' | 'own'; title: string; body: string; example: string }

// The ways a person starts (SKILL.md, step 5: what they bring decides the two pictures).
export const WORK_WAYS: WorkWay[] = [
  {
    id: 'ideas',
    title: 'I have no idea',
    body: 'You do not need one. When your agent asks what the video should show, name it or say "you choose". Pick one of five styles, or say "surprise me". You get two pictures, each with a different idea.',
    example: 'Use the AI Canvas Video skill. Make a video for this project.',
  },
  {
    id: 'loved',
    title: 'I love one of your films',
    body: 'Press "Use this style" on any film on this page and paste the text to your agent. It keeps what you love about the film and makes two pictures in that style, each with a new idea for your product.',
    example: TILE_FILMS.find((f) => f.id === 'product-loop')!.request,
  },
  {
    id: 'reference',
    title: 'I have something I like',
    body: 'Hand it a video file or a website to learn from, and say what you like about it: the colours, the type, the camera, the pace. It takes those and leaves the rest: the scenes, the idea and the words are made new for your product.',
    example: 'Use the AI Canvas Video skill. Make a video for this project with the camera moves of ~/Downloads/reference.mp4 and the look of our site, example.com.',
  },
  {
    id: 'own',
    title: 'I know what I want',
    body: 'Tell it your idea, rough or exact, and hand it your logo or font. You see your own idea twice, in two looks, and pick the one that feels right.',
    example: 'Use the AI Canvas Video skill. Our logo breaks into pieces and the pieces become the app. 10 seconds, vertical. Use logo.svg and Brand.woff2.',
  },
]

export type Craft = {
  title: string
  body: string
  // One moment of a film that ships with the skill, in seconds.
  film: string
  clip: { from: number; to: number }
}

// What the skill teaches, each shown by a moment the rest of the page does not dwell on.
export const CRAFTS: Craft[] = [
  {
    title: 'Materials you could touch',
    body: 'Dough, paper, glaze and metal, all made in code. Here the dough bakes while you watch.',
    film: 'brand-film',
    clip: { from: 4.95, to: 7.75 },
  },
  {
    title: 'Characters that act',
    body: 'It thinks, its eyes tap faster and faster, and then it jumps with two ideas. You always know what it feels.',
    film: 'launch-film',
    clip: { from: 10, to: 15.25 },
  },
  {
    title: 'Words inside the scene',
    body: 'The sea pulls back, and the safe hours are written in the sand. Your words become part of the picture.',
    film: 'app-story',
    clip: { from: 3.6, to: 8.8 },
  },
  {
    title: 'A camera that travels',
    body: 'From the tip of a pen to a wall of more than 1,000 icons, in a single take.',
    film: 'tool-launch',
    clip: { from: 0.05, to: 6.5 },
  },
]

export const SKILLS_FAQ: FaqRow[] = [
  {
    q: 'What is an agent skill?',
    a: 'A skill is a folder with a SKILL.md file that teaches an AI agent how to do one job. AI Canvas Video is made for Claude Code and Codex, and the install command sets it up for both. It follows the open Agent Skills format, so other agents that read SKILL.md, such as Cursor, Gemini CLI and GitHub Copilot, can load it too.',
  },
  {
    q: 'Who can install AI Canvas Video?',
    a: 'It comes with AI Canvas Premium and Lifetime, at no extra price. Sign in, copy the install command with your token in it, and run it in any terminal or paste it to your agent.',
    links: [{ label: 'Premium', href: '/pricing' }],
  },
  {
    q: 'Do I have to pick a style?',
    a: 'No. Say "surprise me" and you get two ideas in two different styles. Describe your own look, or hand over a video to learn from, and your agent follows that. Say "just make it" and it goes straight to a draft, with no pictures first.',
  },
  {
    q: 'Can it follow a video I like?',
    a: 'Yes, to learn from it, not to copy it. Give your agent the video file, one you are allowed to use this way, and say what you like about it. It studies still frames, looks closer at the fast moves, and takes the colours, the type, the camera and the pace. The scenes, the idea and the words are made new for your product. It does not hear the sound.',
  },
  {
    q: 'What happened to whoosh?',
    a: 'AI Canvas Video is whoosh under a new name, with more example films, five styles to pick from, and two pictures to choose between before any video is made. If you have whoosh, run the install command on this page, or your old one: both install AI Canvas Video and remove the old copy, unless you put files of your own in it. The videos you made still render, and the setup you ran is reused.',
  },
  {
    q: 'What is the difference between a skill and a plugin?',
    a: 'A skill is a set of instructions and tools your agent loads when a task calls for it. A plugin is a package for one agent, such as Claude Code, that can bundle skills, commands and hooks. Every entry on this page says which one it is.',
  },
  {
    q: 'What does AI Canvas Video need on my machine?',
    a: 'macOS, Windows or Linux, with Node 20 or newer and ffmpeg. A one-time setup installs Playwright and headless Chromium, about 230 MB, into a per-user cache. Your agent runs it for you on first use. In a sandboxed agent, such as Codex in its default sandbox, approve its commands to run outside the sandbox so it can start the browser.',
  },
  {
    q: 'Which formats can it render?',
    a: 'An mp4 in 16:9, 9:16, 1:1 or 4:5. Your agent first renders a half-size draft for you to check, then the final in HD or 4K at 60 fps, with real motion blur. A film built in 3D can take a few hours in 4K on a small computer.',
  },
  {
    q: 'Does it use AI-generated footage?',
    a: 'No. Every video is JavaScript: one film.js that the engine renders frame by frame in a headless browser on your machine. It does not edit existing footage and it does not generate footage with a model.',
  },
  {
    q: 'Does it add music?',
    a: 'No, only sound effects. When the draft is ready, your agent asks if you want them, and makes them in code for your video, so there are no recordings to license and nobody to credit. You can also use your own sounds, and lay music under it in any editor, if you have the rights to them.',
  },
  {
    q: 'Can I change a video after it renders?',
    a: 'Yes. Every video is a folder with one film.js and a treatment.md that explains it. Ask your agent for a change and it edits the code and renders again, or open film.js and edit it yourself.',
  },
  {
    q: 'Can I use the videos commercially?',
    a: 'Yes, as far as our rights go. We claim none in what you make with AI Canvas Video: use, publish and sell the videos, for yourself or for clients, without credit to us, also after your subscription ends. What is in a video is your responsibility, so give your agent only material you have the rights to, and check the video before you publish it. We do not see or check it. The skill itself may not be shared or resold.',
    links: [{ label: 'Premium License, Section 12', href: '/premium-license' }],
  },
  {
    q: 'Do my files leave my machine?',
    a: 'It renders on your machine and offline: a video loads local files only, and any web request in it is blocked. After its one-time setup, the skill itself goes online for two things: it downloads the Google Fonts a video uses, and it opens a web page you point it to, to see how it looks. Neither sends your files anywhere. Your agent sends what it reads to its own model provider, as it does for any task.',
  },
  {
    q: 'How do I update it?',
    a: 'Run the install command again. It updates the skill in place, and stops first if you changed any of its files, so your edits are never overwritten without your say.',
  },
  {
    q: 'What happens to it if I cancel Premium?',
    a: 'The versions you installed keep working, and we claim no rights in the videos you made, so you can go on using them. You stop receiving updates and new skills.',
    links: [{ label: 'Premium License', href: '/premium-license' }],
  },
]
