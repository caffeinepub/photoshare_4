import { useState } from 'react';
import { PhotoMetadata } from '../backend';
import { useGetUserProfile } from '../hooks/useGetUserProfile';
import { Button } from '@/components/ui/button';
import { Download, User, Calendar, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface PhotoCardProps {
  photo: PhotoMetadata;
}

function formatDate(time: bigint): string {
  const ms = Number(time / BigInt(1_000_000));
  return new Date(ms).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function truncatePrincipal(principal: string): string {
  if (principal.length <= 12) return principal;
  return `${principal.slice(0, 6)}…${principal.slice(-4)}`;
}

export default function PhotoCard({ photo }: PhotoCardProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const uploaderPrincipal = photo.uploader.toString();
  const { data: uploaderProfile } = useGetUserProfile(uploaderPrincipal);

  const imageUrl = photo.image.getDirectURL();

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const bytes = await photo.image.getBytes();
      const blob = new Blob([bytes], { type: 'image/jpeg' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = photo.title ? `${photo.title.replace(/\s+/g, '_')}.jpg` : `snapshare_photo.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Photo downloaded!');
    } catch {
      toast.error('Download failed. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <article className="group bg-card border border-border rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 flex flex-col">
      {/* Image */}
      <div className="relative aspect-[4/3] bg-muted overflow-hidden">
        {!imgLoaded && (
          <div className="absolute inset-0 bg-muted animate-pulse" />
        )}
        <img
          src={imageUrl}
          alt={photo.title ?? 'Community photo'}
          className={`w-full h-full object-cover transition-opacity duration-300 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setImgLoaded(true)}
          loading="lazy"
        />
        {/* Download overlay on hover */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-200 flex items-end justify-end p-3 opacity-0 group-hover:opacity-100">
          <Button
            size="sm"
            onClick={handleDownload}
            disabled={isDownloading}
            className="bg-amber hover:bg-amber-dark text-warm-950 font-body font-semibold border-0 shadow-md"
          >
            {isDownloading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span className="ml-1.5">{isDownloading ? 'Saving…' : 'Download'}</span>
          </Button>
        </div>
      </div>

      {/* Card body */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        {photo.title && (
          <h3 className="font-display font-semibold text-foreground text-base leading-snug line-clamp-2">
            {photo.title}
          </h3>
        )}
        {photo.description && (
          <p className="text-sm text-muted-foreground font-body line-clamp-2 leading-relaxed">
            {photo.description}
          </p>
        )}

        <div className="mt-auto pt-2 border-t border-border/50 flex items-center justify-between gap-2 text-xs text-muted-foreground font-body">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-5 h-5 rounded-full bg-amber/20 flex items-center justify-center flex-shrink-0">
              <User className="w-2.5 h-2.5 text-amber-dark" />
            </div>
            <span className="truncate">
              {uploaderProfile?.name ?? truncatePrincipal(uploaderPrincipal)}
            </span>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <Calendar className="w-3 h-3" />
            <span>{formatDate(photo.uploadTime)}</span>
          </div>
        </div>

        {/* Always-visible download button (mobile-friendly) */}
        <Button
          size="sm"
          variant="outline"
          onClick={handleDownload}
          disabled={isDownloading}
          className="w-full mt-1 font-body text-xs border-amber/40 text-amber-dark hover:bg-amber/10 hover:border-amber sm:hidden"
        >
          {isDownloading ? (
            <><Loader2 className="w-3 h-3 animate-spin mr-1.5" />Saving…</>
          ) : (
            <><Download className="w-3 h-3 mr-1.5" />Download</>
          )}
        </Button>
      </div>
    </article>
  );
}
