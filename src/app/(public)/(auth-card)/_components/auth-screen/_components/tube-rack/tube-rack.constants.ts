export const BLOOD = ['#a53a45', '#6f1822'] as const;
export const SERUM = ['#f3cf7a', '#d99a2b'] as const;
export const PLASMA = ['#f0ddab', '#cfa85c'] as const;

/** Real cap colours. `level` is how full a tube stands before its part of the form is done. A yellow cap separates into serum above blood. */
export const TUBES = [
  { cap: '#7d55b0', liquid: 'blood', level: 0.34 },
  { cap: '#e5b437', liquid: 'serum', level: 0.52 },
  { cap: '#5fa8dc', liquid: 'plasma', level: 0.26 },
  { cap: '#8b979b', liquid: 'blood', level: 0.44 },
  { cap: '#7d55b0', liquid: 'blood', level: 0.58 },
  { cap: '#c9483c', liquid: 'serum', level: 0.3 },
  { cap: '#e5b437', liquid: 'serum', level: 0.46 },
] as const;

export const FULL = 0.84;
