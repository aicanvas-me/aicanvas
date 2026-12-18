// One base for every film and poster on R2; v1 is immutable, a changed file means a v2 prefix.
export const SKILLS_MEDIA_BASE = 'https://pub-110c83a6ed20459da515832c8bdb50c7.r2.dev/skills/whoosh/v1'

const at = (file: string) => `${SKILLS_MEDIA_BASE}/${file}`

export const HERO_FILM = {
  desktop: at('showreel-1080.mp4'),
  mobile: at('showreel-540.mp4'),
  poster: at('showreel-poster.jpg'),
}

// The icons skill's film is its own set on R2, immutable like the whoosh set.
const ICONS_MEDIA_BASE = 'https://pub-110c83a6ed20459da515832c8bdb50c7.r2.dev/skills/icons/v1'

export const ICONS_FILM = {
  desktop: `${ICONS_MEDIA_BASE}/hero-1080.mp4`,
  mobile: `${ICONS_MEDIA_BASE}/hero-540.mp4`,
  poster: `${ICONS_MEDIA_BASE}/hero-poster.jpg`,
}

// The visitor's face in the chat mock-ups, cropped from one of our own photos.
export const YOU_AVATAR = at('avatar-you.jpg')

const tile = (id: string, label: string, tall = false, size = '540') => ({
  id,
  src: at(`${id}-${size}.mp4`),
  poster: at(`${id}-poster.jpg`),
  label,
  tall,
})

// The films that ship inside the skill, in page order. `tall` marks a 9:16 film.
export const TILE_FILMS = [
  tile('product-launch', 'Product launch'),
  tile('product-overview', 'Product overview'),
  tile('feature-tour', 'Feature tour'),
  tile('app-demo', 'App demo'),
  tile('fashion-drop', 'Fashion drop', true, '1080'),
  tile('mobile-app-ad', 'Mobile app ad', true),
  tile('showreel', 'Showreel'),
  tile('camera-moves', 'Camera moves'),
  tile('motion-showcase', 'Motion showcase'),
]
