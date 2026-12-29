export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  paintbox: {
    Tables: {
      likes: {
        Row: {
          palette: string;
          user_id: string;
        };
        Insert: {
          palette: string;
          user_id: string;
        };
        Update: {
          palette?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'likes_palette_fkey';
            columns: ['palette'];
            isOneToOne: false;
            referencedRelation: 'palettes';
            referencedColumns: ['id'];
          },
        ];
      };
      palettes: {
        Row: {
          id: string;
          user_id: string | null;
          name: string;
          mode: 'random' | 'monochrome' | 'analogous' | 'complementary' | 'triadic';
          colors: string[];
          is_public: boolean;
          likes: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          name: string;
          mode: 'random' | 'monochrome' | 'analogous' | 'complementary' | 'triadic';
          colors: string[];
          is_public?: boolean;
          likes?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          name?: string;
          mode?: 'random' | 'monochrome' | 'analogous' | 'complementary' | 'triadic';
          colors?: string[];
          is_public?: boolean;
          likes?: number;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      are_colors: {
        Args: { p_colors: string[] };
        Returns: boolean;
      };
      keep: {
        Args: { p_name: string; p_mode: string; p_colors: string[]; p_is_public: boolean };
        Returns: string;
      };
      like: {
        Args: { p_id: string; p_on: boolean };
        Returns: undefined;
      };
      wall: {
        Args: { p_mode: string; p_sort: string; p_page: number };
        Returns: {
          id: string;
          name: string;
          mode: string;
          colors: string[];
          author: string;
          likes: number;
          is_liked: boolean;
          is_mine: boolean;
        }[];
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
