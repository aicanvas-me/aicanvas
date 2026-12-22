// The video skill's films and posters on R2. A set is immutable: a changed file means a new prefix.
const R2 = 'https://pub-110c83a6ed20459da515832c8bdb50c7.r2.dev/skills'
const V1 = `${R2}/whoosh/v1`
// Films added or changed with version 2.0. NEXT_PUBLIC_SKILL_FILMS previews them before the upload.
const V2 = process.env.NEXT_PUBLIC_SKILL_FILMS || `${R2}/video/v2`

const at = (file: string) => `${V2}/${file}`

export const HERO_FILM = {
  desktop: at('launch-film-1080.mp4'),
  mobile: at('launch-film-540.mp4'),
  poster: at('launch-film-poster.jpg'),
}

// The reel whose chapters loop in the craft cards.
export const SHOWREEL = at('showreel-540.mp4')

// The icons skill's film is its own set.
const ICONS_MEDIA_BASE = `${R2}/icons/v1`

export const ICONS_FILM = {
  desktop: `${ICONS_MEDIA_BASE}/hero-1080.mp4`,
  mobile: `${ICONS_MEDIA_BASE}/hero-540.mp4`,
  poster: `${ICONS_MEDIA_BASE}/hero-poster.jpg`,
}

// The visitor's face in the chat mock-ups, cropped from one of our own photos.
export const YOU_AVATAR = `${V1}/avatar-you.jpg`

// `love` finishes "I love ..." in the request a visitor copies; `id` is the film's folder in the skill.
// `start` skips an opening that is almost empty; the loop then runs from the beginning.
const tile = (id: string, label: string, love: string, { tall = false, base = V2, size = '540', start = 0 } = {}) => ({
  id,
  request: `Use the AI Canvas Video skill. I love your ${id} example: ${love}. Make a video for this project in that style, with a new idea for my product.`,
  src: `${base}/${id}-${size}.mp4${start ? `#t=${start}` : ''}`,
  poster: `${base}/${id}-poster.jpg`,
  label,
  tall,
})

// The five pictures of the style sheet the skill shows first, in its order.
export const STYLE_PICTURES = [1, 2, 3, 4, 5].map((n) => at(`style-${n}.jpg`))

// The films that ship inside the skill, in page order. `tall` marks a 9:16 film.
// The first nine are the ones the sections above the wall do not show already.
export const TILE_FILMS = [
  tile('brand-film', 'Brand film', 'the brass press stamping words into dough, the oven light that turns it gold, the last cookie that becomes the logo'),
  tile('seasonal-offer', 'Seasonal offer', 'the paper stamps coming through a letterbox, the real 3D hall, the calm winter light'),
  tile('glintwave', 'Festival drop', 'the shiny foil stickers that peel, the dive through a letter, the photos hanging in the air', { tall: true, start: 2.9 }),
  tile('saas-launch', 'SaaS launch', 'the four suns printed in four inks, the colours that mix where they overlap, the dive into the dark sliver'),
  tile('component-loop', 'Component loop', 'the coloured rope behind the dark card and the light that runs along it'),
  tile('food-reel', 'Food reel', 'the thick glossy sauce that fills the screen and the type that floats in it', { tall: true }),
  tile('component-promo', 'Component promo', 'the dark matte 3D block behind the card and the soft window light'),
  tile('motion-showcase', 'Motion showcase', 'the chrome object, the falling letters, the bright orange and cobalt'),
  tile('food-launch', 'Food launch', 'the wall of tiles with one letter on each and the heat that climbs row by row', { tall: true }),
  tile('launch-film', 'Launch film', 'the small metal machine with two keys for eyes, the way it thinks and winks, the soft grey studio and the one red cup'),
  tile('tool-launch', 'Tool launch', 'the pen plotter drawing on a long roll of paper, the morning light, the single take with no cuts'),
  tile('product-loop', 'Product loop', 'the dark red theatre, the warm light, the card floating over a real 3D world'),
  tile('fashion-drop', 'Fashion drop', 'the fast cuts, the torn black and white photos, the one violet', { tall: true, base: V1, size: '1080', start: 3 }),
  tile('app-story', 'App story', 'the beach seen from straight above, the words pressed in sand, the slow pace'),
  tile('hero-loop', 'Hero loop', 'the pull back from one small thing to more than a thousand of it, the green glazed tiles'),
  tile('mobile-app-ad', 'Mobile app ad', 'the phone used by touch in close-up and the warm cream and ember colours', { tall: true, base: V1 }),
  tile('website-loop', 'Website loop', 'the endless strip of paper on a deep green table and the loop with no visible restart'),
  tile('product-launch', 'Product launch', 'the dark stage lit from above, the wall of cards in depth, the 3D drum of words', { base: V1 }),
  tile('social-ad', 'Social ad', 'the giant type, the sticker that keeps changing shape, the loud violet and lime', { tall: true }),
  tile('feature-tour', 'Feature tour', 'the close-ups of each interface being used and the calm ending', { base: V1 }),
  tile('app-demo', 'App demo', 'the one card that stays on screen from start to end, the warm paper, the single green', { base: V1 }),
  tile('product-overview', 'Product overview', 'the many small working parts on screen at once and the flip from dark to light', { base: V1 }),
  tile('camera-moves', 'Camera moves', 'the camera that cranes, dives and whips over one still set', { base: V1 }),
  tile('showreel', 'Showreel', 'the huge type, the violet and lime floods, the pile of pills that falls', { start: 2.6 }),
]

const poster = (id: string) => TILE_FILMS.find((f) => f.id === id)!.poster
export const IDEAS_TALLYROOM = [
  { picture: poster('hero-loop'), name: 'The tally', line: 'A crumpled receipt snaps straight, and the camera pulls back to 1,200 of them on old kitchen tiles.' },
  { picture: poster('website-loop'), name: 'The endless receipt', line: 'One long strip of paper runs past, a whole month in one slow move.' },
]
