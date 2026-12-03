import { lin } from '../core/math.js';
export const KIND = {
  PLASTER: 0, BRICK: 1, ASHLAR: 2, SLATE: 3, TILE: 4, PAINT: 5, GLASS: 6, IRON: 7, TIMBER: 8, SLEEPER: 9,
  RUST: 10, LAMP: 11, PAVING: 12, WHITE: 13, STONE: 14, STRAW: 15, SIGNAL: 16, COPING: 17, GRAVEL: 18, LEAD: 19,
};
export const rgb = (hex) => lin(hex);
