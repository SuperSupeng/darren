/** The courtyard plan is shared by object placement, lighting and navigation. */
export const PLACEMENT = {
  work: [0, -6],
  library: [-4.2, 0],
  products: [5.2, 0],
  tea: [2.3, 5.7],
} as const;

export const ROOMS = {
  work: [-3.8, 3.8, -11, -2.8],
  library: [-11, -5.4, -5, 2.8],
  products: [5.4, 11, -5, 2.8],
} as const;

export { GARDEN_PLOT as COURT_GARDEN } from './gardenPlan';
export const ENTRANCE = [-3, 9.45] as const;
