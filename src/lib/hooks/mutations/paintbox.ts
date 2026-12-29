'use client';

import { type InfiniteData, useMutation, useQueryClient } from '@tanstack/react-query';

import type { ChangeDto, KeepDto } from '@app-types';

import { paintboxApi, type WallPageResult } from '@api/handlers';

/** What a person's own palettes are shown in: their list, and the wall. */
const useStale = () => {
  const queryClient = useQueryClient();
  return () => Promise.all([queryClient.invalidateQueries({ queryKey: ['mine'] }), queryClient.invalidateQueries({ queryKey: ['wall'] })]);
};

export function useKeepMutation() {
  const onSuccess = useStale();
  return useMutation({ mutationFn: (palette: KeepDto) => paintboxApi.keep(palette), onSuccess });
}
export function useChangeMutation() {
  const onSuccess = useStale();
  return useMutation({ mutationFn: (change: ChangeDto) => paintboxApi.change(change), onSuccess });
}
export function useRemoveMutation() {
  const onSuccess = useStale();
  return useMutation({ mutationFn: (id: string) => paintboxApi.remove(id), onSuccess });
}

/** The heart fills at once, and empties again if the like didn't get through. */
export function useLikeMutation() {
  const queryClient = useQueryClient();
  const mark = (id: string, isOn: boolean) =>
    queryClient.setQueriesData<InfiniteData<WallPageResult>>(
      { queryKey: ['wall'] },
      (wall) =>
        wall && {
          ...wall,
          pages: wall.pages.map((page) => ({
            ...page,
            palettes: page.palettes.map((each) =>
              each.id === id && each.isLiked !== isOn ? { ...each, isLiked: isOn, likes: each.likes + (isOn ? 1 : -1) } : each,
            ),
          })),
        },
    );
  return useMutation({
    mutationFn: (like: { id: string; isOn: boolean }) => paintboxApi.like(like),
    onMutate: ({ id, isOn }) => mark(id, isOn),
    onError: (_error, { id, isOn }) => mark(id, !isOn),
  });
}
