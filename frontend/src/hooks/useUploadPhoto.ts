import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { ExternalBlob } from '../backend';

interface UploadPhotoParams {
  title: string | null;
  description: string | null;
  imageBytes: Uint8Array;
  onProgress?: (percentage: number) => void;
}

export function useUploadPhoto() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ title, description, imageBytes, onProgress }: UploadPhotoParams) => {
      if (!actor) throw new Error('Actor not available. Please sign in.');

      // Cast to ArrayBuffer explicitly to satisfy ExternalBlob.fromBytes type requirement
      const safeBytes = new Uint8Array(imageBytes.buffer as ArrayBuffer);
      let blob = ExternalBlob.fromBytes(safeBytes);
      if (onProgress) {
        blob = blob.withUploadProgress(onProgress);
      }

      return actor.uploadPhoto(title, description, blob);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allPhotos'] });
    },
  });
}
