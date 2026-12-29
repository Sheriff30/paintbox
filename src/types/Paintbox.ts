export type Mode = 'random' | 'monochrome' | 'analogous' | 'complementary' | 'triadic';
export type Role = 'page' | 'cards' | 'buttons' | 'footer' | 'text';
export type Blindness = 'none' | 'protan' | 'deutan' | 'tritan' | 'mono';
export type ColorScale = { step: number; hex: string; isOwn: boolean }[];

type Palette = { id: string; name: string; mode: Mode; colors: string[]; likes: number };
export type MyPalette = Palette & { isPublic: boolean };
export type WallPalette = Palette & { author: string | null; isLiked: boolean; isMine: boolean };
export type WallSort = 'new' | 'liked';
export type KeepDto = Pick<MyPalette, 'name' | 'mode' | 'colors' | 'isPublic'>;
export type ChangeDto = Pick<MyPalette, 'id'> & Partial<Pick<MyPalette, 'name' | 'isPublic'>>;
