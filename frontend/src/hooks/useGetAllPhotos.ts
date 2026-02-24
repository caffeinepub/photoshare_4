import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import { PhotoMetadata } from '../backend';

export function useGetAllPhotos() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<PhotoMetadata[]>({
    queryKey: ['allPhotos'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPhotos();
    },
    enabled: !!actor && !actorFetching,
  });
}
