/** The factory tour lives in its own repo: artdataviz/ekskavator-sochi-tour. */
export const tourUrl = (scene: Scene) => `https://tour.ekskavator-sochi.ru/?lang=ru&startscene=${scene}`;

/** Scene names from the live `tour.xml` and `models.xml`, read on 12.12.2026. The tour opens its first scene for any other name. */
export const scenes = [
  'r10', 'r13', 'r15', 'r18', 'r22', 'r32',
  'showroom3', 'showroom4', 'showroom5', 'showroom6', 'showroom7', 'showroom8', 'showroom9', 'shipping', 'sales', 'showroom2',
  'history', 'mini1', 'mini2', 'mini3', 'mini4', 'mini_store', 'warehouse', 'assembly', 'large_base', 'forging', 'painting', 'large_store', 'welding',
] as const;

export type Scene = (typeof scenes)[number];
