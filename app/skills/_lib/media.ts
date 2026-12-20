// The video skill's films and posters on R2. A set is immutable: a changed file means a new prefix.
const R2 = 'https://pub-110c83a6ed20459da515832c8bdb50c7.r2.dev/skills'
const V1 = `${R2}/whoosh/v1`
// Films added or changed with version 2.0. NEXT_PUBLIC_SKILL_FILMS previews them before the upload.
const V2 = process.env.NEXT_PUBLIC_SKILL_FILMS || `${R2}/video/v2`

const at = (file: string) => `${V2}/${file}`

export const HERO_FILM = {
  desktop: at('showreel-1080.mp4'),
  mobile: at('showreel-540.mp4'),
  poster: at('showreel-poster.jpg'),
}

// The icons skill's film is its own set.
const ICONS_MEDIA_BASE = `${R2}/icons/v1`

export const ICONS_FILM = {
  desktop: `${ICONS_MEDIA_BASE}/hero-1080.mp4`,
  mobile: `${ICONS_MEDIA_BASE}/hero-540.mp4`,
  poster: `${ICONS_MEDIA_BASE}/hero-poster.jpg`,
}

// The visitor's face in the chat mock-ups, cropped from one of our own photos.
export const YOU_AVATAR = `${V1}/avatar-you.jpg`

const tile = (id: string, label: string, { tall = false, base = V2, size = '540' } = {}) => ({
  id,
  src: `${base}/${id}-${size}.mp4`,
  poster: `${base}/${id}-poster.jpg`,
  label,
  tall,
})

// The films that ship inside the skill, in page order. `tall` marks a 9:16 film.
export const TILE_FILMS = [
  tile('tool-launch', 'Tool launch'),
  tile('seasonal-offer', 'Seasonal offer'),
  tile('glintwave', 'Festival drop', { tall: true }),
  tile('product-loop', 'Product loop'),
  tile('product-launch', 'Product launch', { base: V1 }),
  tile('food-reel', 'Food reel', { tall: true }),
  tile('component-promo', 'Component promo'),
  tile('app-story', 'App story'),
  tile('fashion-drop', 'Fashion drop', { tall: true, base: V1, size: '1080' }),
  tile('website-loop', 'Website loop'),
  tile('hero-loop', 'Hero loop'),
  tile('food-launch', 'Food launch', { tall: true }),
  tile('feature-tour', 'Feature tour', { base: V1 }),
  tile('component-loop', 'Component loop'),
  tile('mobile-app-ad', 'Mobile app ad', { tall: true, base: V1 }),
  tile('app-demo', 'App demo', { base: V1 }),
  tile('product-overview', 'Product overview', { base: V1 }),
  tile('social-ad', 'Social ad', { tall: true }),
  tile('camera-moves', 'Camera moves', { base: V1 }),
  tile('motion-showcase', 'Motion showcase'),
  tile('showreel', 'Showreel'),
]
