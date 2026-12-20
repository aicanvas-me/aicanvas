// Mask layer of half holes along one edge; `round` keeps them even at any size.
export const punch = (at: string, tile: string) =>
  `radial-gradient(circle 6px at ${at}, transparent 5.5px, #000 6px) 0 0 / ${tile} round intersect`
