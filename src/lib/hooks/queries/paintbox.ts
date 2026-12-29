'use client';

import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import type { Mode, WallSort } from '@app-types';

import { useAuth } from '@hooks/shared';

import { paintboxApi } from '@api/handlers';

/** Each person's own under a key of their own, so they never mix. */
const usePerson = () => useAuth().currentUser?.userId ?? 'guest';

export const useWallQuery = (mode: Mode | null, sort: WallSort) =>
  useInfiniteQuery({
    queryKey: ['wall', usePerson(), mode, sort],
    queryFn: ({ pageParam }) => paintboxApi.wall(mode, sort, pageParam),
    initialPageParam: 0,
    getNextPageParam: ({ next }) => next,
  });

export const useMineQuery = () => useQuery({ queryKey: ['mine', usePerson()], queryFn: () => paintboxApi.mine() });
