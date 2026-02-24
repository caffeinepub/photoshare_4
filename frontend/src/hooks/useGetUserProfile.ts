import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import { UserProfile } from '../backend';
import { Principal } from '@dfinity/principal';

export function useGetUserProfile(principalStr: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserProfile | null>({
    queryKey: ['userProfile', principalStr],
    queryFn: async () => {
      if (!actor) return null;
      try {
        const principal = Principal.fromText(principalStr);
        return actor.getUserProfile(principal);
      } catch {
        return null;
      }
    },
    enabled: !!actor && !actorFetching && !!principalStr,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
  });
}
