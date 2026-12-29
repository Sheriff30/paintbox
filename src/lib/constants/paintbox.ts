import type { Blindness, WallSort } from '@app-types';

/** What the wells hold on the first visit. */
export const FIRST_COLORS = ['EEE8DF', 'D8A38C', 'B6363F', '87294D', '551B45'].map((code) => `#${code}`);
export const HISTORY_MAX = 50;
export const PALETTE_NAME_MAX = 40;
export const SIGHTS: Blindness[] = ['none', 'deutan', 'protan', 'tritan', 'mono'];
export const WALL_SORTS: WallSort[] = ['new', 'liked'];
export const WALL_PAGE = 24;
