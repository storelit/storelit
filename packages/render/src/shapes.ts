/** Measures of the devices in packages/render/models, in millimetres. Written by scripts/models/draw.py. */
export interface DeviceShape {
  /** Width, height and depth of the front's body, without buttons, cameras and stand. */
  size: readonly [number, number, number]
  /** Beside, above and below the screen. */
  edge: readonly [number, number, number]
  /** Radius of the body's corners, of phones and tablets. */
  corner?: number
  /** Radius of the screen's corners, above and below, where they do not follow the body's. */
  round?: readonly [number, number]
  /** Where our glass starts, from the side. */
  rim?: number
  /**
   * What sits over the screen: its width, its height, and its middle below the screen's upper edge. A fourth number is
   * how far that is to the right of the screen's middle.
   */
  cut?: readonly [number, number, number, number?]
  /**
   * The cut is in the middle of the right side, as on a tablet whose camera is above its screen when it is held
   * sideways. Its measures are then as seen that way.
   */
  aside?: boolean
  /** Radius of the corners at the hinge, on the left of a folding phone that is shut: of its body and of its screen. */
  hinge?: readonly [number, number]
  /** How far in front of its inner glass a folding phone turns, and how far the bar at its hinge sticks out when shut. */
  pivot?: number
  spine?: number
}
export const SHAPES = {
  'iphone-pro': { size: [78.0, 163.4, 8.75], edge: [2.56, 2.52, 2.52], corner: 12.8, rim: 1.2, cut: [15.9, 6.1, 5.3] },
  iphone: { size: [71.5, 149.6, 7.95], edge: [2.45, 2.41, 2.41], corner: 12.7, rim: 1.25, cut: [20.8, 6.0, 5.55] },
  'iphone-air': { size: [74.7, 156.2, 5.64], edge: [2.56, 2.56, 2.56], corner: 12.9, rim: 1.2, cut: [20.8, 6.0, 6.4] },
  'iphone-notch': {
    size: [71.5, 146.7, 7.8],
    edge: [3.45, 3.44, 3.44],
    corner: 11.4,
    rim: 1.0,
    cut: [26.8, 5.5, 2.74],
  },
  phone: { size: [76.5, 163.8, 8.9], edge: [2.42, 2.69, 2.69], corner: 7.2, rim: 0.9 },
  'android-round': {
    size: [71.9, 152.7, 8.4],
    edge: [3.11, 3.07, 3.07],
    corner: 13.0,
    rim: 1.15,
    cut: [4.4, 4.4, 5.0],
  },
  'android-square': {
    size: [78.1, 163.6, 7.9],
    edge: [2.33, 2.23, 2.23],
    corner: 7.8,
    rim: 0.95,
    cut: [3.9, 3.9, 3.4],
  },
  'samsung-base': { size: [71.7, 149.6, 7.2], edge: [2.48, 2.49, 2.49], corner: 8.8, rim: 0.95, cut: [3.9, 3.9, 3.95] },
  ipad: { size: [215.5, 281.6, 5.1], edge: [8.46, 8.41, 8.41], corner: 14.2, rim: 0.95 },
  'ipad-11': { size: [179.5, 248.6, 7.0], edge: [10.86, 10.77, 10.77], corner: 13.0, rim: 0.95 },
  'ipad-mini': { size: [132.6, 195.3, 5.4], edge: [7.4, 7.43, 7.43], corner: 10.0, rim: 0.9 },
  'android-tablet': { size: [187.8, 289.5, 5.3], edge: [8.97, 9.02, 9.02], corner: 9.6, round: [3.4, 3.4], rim: 0.95 },
  'tablet-ultra': {
    size: [208.5, 326.3, 5.1],
    edge: [6.3, 6.27, 6.27],
    corner: 10.5,
    round: [3.4, 3.4],
    rim: 0.95,
    cut: [15.0, 3.6, 1.8],
    aside: true,
  },
  'iphone-duo': {
    size: [82.3, 117.8, 11.3],
    edge: [2.55, 2.74, 2.74],
    corner: 12.6,
    hinge: [1.2, 1.8],
    pivot: 0.45,
    spine: 1.8,
    rim: 0.95,
    cut: [6.4, 6.4, 8.4, 30.0],
  },
  'iphone-duo-open': {
    size: [164.6, 117.8, 5.2],
    edge: [3.44, 3.43, 3.43],
    corner: 12.6,
    pivot: 0.45,
    spine: 1.8,
    rim: 0.95,
  },
  'android-fold': {
    size: [80.7, 123.9, 9.7],
    edge: [3.32, 3.44, 3.44],
    corner: 5.2,
    hinge: [0.9, 1.0],
    pivot: 0.35,
    spine: 1.2,
    rim: 0.9,
    cut: [3.9, 3.9, 4.3, 0],
    round: [2.4, 2.4],
  },
  'android-fold-open': {
    size: [161.4, 123.9, 4.5],
    edge: [3.55, 3.71, 3.71],
    corner: 5.2,
    pivot: 0.35,
    spine: 1.2,
    rim: 0.9,
    cut: [3.9, 3.9, 4.6, 40.35],
    round: [2.4, 2.4],
  },
  'pixel-fold': {
    size: [75.2, 155.2, 10.1],
    edge: [3.22, 3.06, 3.06],
    corner: 10.0,
    hinge: [1.0, 1.2],
    pivot: 0.05,
    spine: 0.8,
    rim: 1.0,
    cut: [3.6, 3.6, 4.0, 0],
  },
  'pixel-fold-open': {
    size: [150.4, 155.2, 5.0],
    edge: [4.33, 4.13, 4.13],
    corner: 10.0,
    pivot: 0.05,
    spine: 0.8,
    rim: 1.0,
    cut: [3.6, 3.6, 4.2, 62.87],
  },
  'fold-ultra': {
    size: [71.6, 158.4, 8.9],
    edge: [3.3, 3.36, 3.36],
    corner: 6.0,
    hinge: [0.9, 1.0],
    pivot: 0.35,
    spine: 1.2,
    rim: 0.9,
    cut: [3.9, 3.9, 4.4, 0],
    round: [2.6, 2.6],
  },
  'fold-ultra-open': {
    size: [143.2, 158.4, 4.1],
    edge: [3.71, 3.84, 3.84],
    corner: 6.0,
    pivot: 0.35,
    spine: 1.2,
    rim: 0.9,
    cut: [3.9, 3.9, 4.6, 35.8],
    round: [2.6, 2.6],
  },
  'macbook-pro': { size: [355.6, 243.0, 3.4], edge: [4.2, 4.2, 12.2], round: [5.2, 2.6], cut: [12.4, 5.6, 4.7] },
  'macbook-air': { size: [304.1, 212.4, 3.6], edge: [6.91, 6.91, 16.8], round: [5.6, 0.0], cut: [36.0, 6.9, 3.45] },
  laptop: { size: [309.5, 209.7, 4.4], edge: [3.98, 5.8, 15.44] },
  'laptop-dark': { size: [355.0, 248.0, 4.2], edge: [5.21, 8.0, 24.63] },
  'galaxy-book': { size: [314.2, 214.0, 4.0], edge: [6.33, 6.6, 18.93] },
  'macbook-neo': { size: [297.5, 204.0, 4.0], edge: [9.11, 10.0, 19.33], round: [5.0, 0.0] },
  'surface-laptop': { size: [301.0, 218.0, 4.6], edge: [4.92, 7.4, 16.5] },
  'surface-pro': { size: [287.0, 209.0, 9.3], edge: [6.51, 13.17, 13.18], corner: 8.5 },
  imac: { size: [547.0, 374.8, 11.5], edge: [12.51, 12.8, 68.39] },
  monitor: { size: [612.1, 355.6, 61.0], edge: [7.68, 7.68, 12.26] },
} as const satisfies Record<string, DeviceShape>
