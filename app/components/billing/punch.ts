// One mask layer that punches half holes along one edge, the stamp look of the
// New Year card and band. The browser rounds the count, so the holes stay even
// and the corners whole at any size.
export const punch = (at: string, tile: string) =>
  `radial-gradient(circle 6px at ${at}, transparent 5.5px, #000 6px) 0 0 / ${tile} round intersect`
