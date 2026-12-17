// Destino · marques du logo (SVG, sans texte). Palette du jeu : vermillon #c8452a, crème #f6ecda, fond #101a1c.
// Utilisé par les planches et les visuels (marketing/*.html) ; le jeu garde son propre logoMark (src/ui/icons.js).
export const V = '#c8452a', C = '#f6ecda', F = '#101a1c';
const GALET = 'M24 2C37 1 47 10 46 24C47 38 37 47 24 46C10 47 1 38 2 24C1 10 11 1 24 2Z';

// A · Le carrefour (logo actuel) : un galet, un chemin qui se sépare en deux
export const carrefour = (fond = V, trait = C) => `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><path d="${GALET}" fill="${fond}"/><path d="M24 39V28C24 21 18 18 14 13M24 28C24 21 30 18 34 13" stroke="${trait}" stroke-width="4.4" fill="none" stroke-linecap="round"/></svg>`;

// B · La route : même idée, mais une route vue de face qui s'affine vers l'horizon (la vie devant soi)
export const route = (fond = V, trait = C, id = 'r') => `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="${id}"><path d="${GALET}"/></clipPath></defs><path d="${GALET}" fill="${fond}"/><path clip-path="url(#${id})" fill="${trait}" d="M18.6 48L21.7 28.2C22.2 23.4 18.4 19.6 12.2 13.6L14.4 11.9C19.6 16.6 23 19.6 24 22.6C25 19.6 28.4 16.6 33.6 11.9L35.8 13.6C29.6 19.6 25.8 23.4 26.3 28.2L29.4 48Z"/><path d="M24 33.5V37.5M24 41V44" stroke="${fond}" stroke-width="1.6" stroke-linecap="round" clip-path="url(#${id})"/></svg>`;

// C · Le dé : quatre points disposés en Y. Le hasard et le choix, sur une seule face.
export const de = (fond = V, trait = C) => `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><g transform="rotate(-8 24 24)"><path d="M14 4H34C40 4 44 8 44 14V34C44 40 40 44 34 44H14C8 44 4 40 4 34V14C4 8 8 4 14 4Z" fill="${fond}"/><g fill="${trait}"><circle cx="15.5" cy="14.5" r="4"/><circle cx="32.5" cy="14.5" r="4"/><circle cx="24" cy="24.5" r="4"/><circle cx="24" cy="35" r="4"/></g></g></svg>`;

export const MARQUES = { carrefour, route, de };
