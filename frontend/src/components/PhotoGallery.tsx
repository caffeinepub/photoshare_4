import { useGetAllPhotos } from '../hooks/useGetAllPhotos';
import PhotoCard from './PhotoCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Images } from 'lucide-react';

export default function PhotoGallery() {
  const { data: photos, isLoading, isError } = useGetAllPhotos();

  return (
    <div className="py-8">
      <div className="flex items-center gap-2 mb-6">
        <Images className="w-5 h-5 text-amber" />
        <h2 className="font-display font-bold text-2xl text-foreground">Community Gallery</h2>
        {photos && photos.length > 0 && (
          <span className="ml-1 text-sm text-muted-foreground font-body">
            ({photos.length} {photos.length === 1 ? 'photo' : 'photos'})
          </span>
        )}
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-2xl overflow-hidden bg-card border border-border shadow-xs">
              <Skeleton className="w-full aspect-[4/3]" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {isError && (
        <div className="text-center py-16 text-muted-foreground font-body">
          <p className="text-lg">Failed to load photos. Please try again.</p>
        </div>
      )}

      {!isLoading && !isError && photos && photos.length === 0 && (
        <div className="text-center py-20 flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-amber/10 flex items-center justify-center">
            <Images className="w-9 h-9 text-amber/60" />
          </div>
          <div>
            <p className="font-display font-semibold text-xl text-foreground">No photos yet</p>
            <p className="text-muted-foreground font-body mt-1">Be the first to share a photo with the community!</p>
          </div>
        </div>
      )}

      {!isLoading && !isError && photos && photos.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[...photos].reverse().map((photo, index) => (
            <PhotoCard key={index} photo={photo} />
          ))}
        </div>
      )}
    </div>
  );
}
