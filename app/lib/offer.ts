// The annual offer, in one place.
//
// Two surfaces quote it now: the pill in the top bar on the home page and the
// Premium card on /pricing. The numbers used to live inside PremiumCards
// alone, which was safe while the card was the only thing that said them out
// loud. A second surface makes drift possible, so the figures and the closing
// date live here and both surfaces read them.

export const MONTHLY_PRICE = 8.99
export const YEARLY_PRICE = 49.99
/** One payment, Premium for life (tax-exclusive like Monthly). */
export const LIFETIME_PRICE = 125

/** Twelve monthly payments: what a year costs without the annual plan. A real
 *  alternative price rather than an invented "was", which is what makes the
 *  struck figure on both surfaces a true comparison. */
export const YEARLY_ANCHOR = Number((MONTHLY_PRICE * 12).toFixed(2))

/** Rounded for display: 49.99 against 107.88 is 53.7%, shown as 54%. */
export const YEARLY_SAVING_PCT = Math.round((1 - YEARLY_PRICE / YEARLY_ANCHOR) * 100)

/** The annual price expressed per month, the hook on the Premium card. */
export const YEARLY_PER_MONTH = YEARLY_PRICE / 12

/** When the founding offer closes, in Berlin time, where the shop is.
 *
 *  The banner counts down to this instant and takes itself off the bar once it
 *  passes, so the bar can never show a timer at zero or a sale that has ended.
 *  Moving the date means moving the offer with it: a countdown that resets to
 *  the same price is the one thing this file cannot keep honest. */
export const OFFER_ENDS = new Date('2026-10-14T23:59:59+02:00')

/** The New Year gift: a Paddle code on the Lifetime price only. Percent and
 *  dates mirror the discount in Paddle, which is what charges the buyer. */
export const NEW_YEAR = {
  code: 'WELCOME2027',
  percent: 30,
  from: Date.parse('2026-12-20T00:00:00+01:00'),
  until: Date.parse('2027-01-07T23:59:59+01:00'),
  untilLabel: '7 January',
}

/** Checked on every request, so the gift leaves the site without a deploy. */
export const newYearLive = (now = Date.now()) => now >= NEW_YEAR.from && now <= NEW_YEAR.until

/** Prices are quoted to the cent everywhere on the site. */
export const usd = (n: number) => `$${n.toFixed(2)}`

export const PREMIUM_FEATURES = [
  'Every premium component and block, one command install',
  'Full design systems, tokens to templates',
  'All premium templates, source included',
  'Every icon in all four styles',
  'All agent skills, including AI Canvas Icons and whoosh',
  'New premium releases included as they ship',
  'Use in commercial and client projects',
  'Cancel anytime',
]

// The Lifetime card's own list: what one payment adds on top of Premium, each
// line from the Lifetime ruling (every future release, no renewal, installs
// stay theirs). Shown only while the Lifetime switch is on.
export const LIFETIME_FEATURES = [
  'One payment, no renewal to manage',
  'Every future premium release included',
  'Installed components stay yours forever',
]
