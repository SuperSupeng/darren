import type { Point, Zone } from './config';

export type ActivityId = 'tea' | 'book' | 'model';
export type ActivityCommand = 'primary' | 'previous' | 'next' | 'reset';
export type VisitState = { nearby: ActivityId | null; active: ActivityId | null; busy: boolean; tea: 'empty' | 'pouring' | 'served'; page: number; exploded: boolean; angle: number };
export const INITIAL_VISIT: VisitState = { nearby: null, active: null, busy: false, tea: 'empty', page: 0, exploded: false, angle: 0 };
export const ACTIVITIES: Record<ActivityId, { zone: Zone; anchor: Point; view: Point; target: Point }> = {
  tea: { zone: 'terrace', anchor: [8.6, .88, 8.9], view: [9.25, 1.35, 10.05], target: [8.6, .77, 8.9] },
  book: { zone: 'library', anchor: [-8.8, 1.03, -2.4], view: [-8.65, 1.8, -1.4], target: [-8.8, .95, -2.4] },
  model: { zone: 'products', anchor: [9.15, 1.6, -2.45], view: [9.87, 2.28, -.53], target: [9.15, 1.42, -2.45] },
};
export const ACTIVITY_FOR_ZONE: Partial<Record<Zone, ActivityId>> = { terrace: 'tea', library: 'book', products: 'model' };
export const activityLabel = (id: ActivityId, zh: boolean) => ({ tea: zh ? '坐下喝茶' : 'Sit for tea', book: zh ? '翻阅手记' : 'Read the journal', model: zh ? '把玩建筑模型' : 'Explore the model' })[id];
