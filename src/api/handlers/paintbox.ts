import type { ChangeDto, KeepDto, Mode, MyPalette, WallPalette, WallSort } from '@app-types';

import { WALL_PAGE } from '@constants';

import { asSomebody, database } from './session';

export type WallPageResult = { palettes: WallPalette[]; next: number | null };

export const paintboxApi = {
  async wall(mode: Mode | null, sort: WallSort, page: number): Promise<WallPageResult> {
    const { data, error } = await (await database()).rpc('wall', { p_mode: mode ?? '', p_sort: sort, p_page: page });
    if (error) throw error;
    const palettes = data.map(({ is_liked, is_mine, ...palette }): WallPalette => ({
      ...palette,
      mode: palette.mode as Mode,
      isLiked: is_liked,
      isMine: is_mine,
    }));
    return { palettes: palettes.slice(0, WALL_PAGE), next: palettes.length > WALL_PAGE ? page + 1 : null };
  },
  async mine(): Promise<MyPalette[]> {
    const client = await database();
    const { data: signed } = await client.auth.getSession();
    // Whoever never kept anything isn't made a guest only for looking.
    if (!signed.session) return [];
    const { data, error } = await client
      .from('palettes')
      .select('id, name, mode, colors, likes, is_public')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data.map(({ is_public, ...palette }) => ({ ...palette, mode: palette.mode as Mode, isPublic: is_public }));
  },
  async keep({ name, mode, colors, isPublic }: KeepDto): Promise<void> {
    const { error } = await (await asSomebody()).rpc('keep', { p_name: name, p_mode: mode, p_colors: colors, p_is_public: isPublic });
    if (error) throw error;
  },
  async change({ id, name, isPublic }: ChangeDto): Promise<void> {
    const { error } = await (await asSomebody()).from('palettes').update({ name, is_public: isPublic }).eq('id', id);
    if (error) throw error;
  },
  async remove(id: string): Promise<void> {
    const { error } = await (await asSomebody()).from('palettes').delete().eq('id', id);
    if (error) throw error;
  },
  async like({ id, isOn }: { id: string; isOn: boolean }): Promise<void> {
    const { error } = await (await asSomebody()).rpc('like', { p_id: id, p_on: isOn });
    if (error) throw error;
  },
};
