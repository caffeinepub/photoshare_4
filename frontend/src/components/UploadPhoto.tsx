import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { useUploadPhoto } from '../hooks/useUploadPhoto';
import { ImagePlus, X, Upload } from 'lucide-react';
import { toast } from 'sonner';

export default function UploadPhoto() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { mutate: uploadPhoto, isPending } = useUploadPhoto();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be under 10 MB.');
      return;
    }
    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreview(url);
    setIsExpanded(true);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please drop an image file.');
      return;
    }
    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreview(url);
    setIsExpanded(true);
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreview(null);
    setTitle('');
    setDescription('');
    setUploadProgress(0);
    setIsExpanded(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    const bytes = new Uint8Array(await selectedFile.arrayBuffer());
    setUploadProgress(0);

    uploadPhoto(
      {
        title: title.trim() || null,
        description: description.trim() || null,
        imageBytes: bytes,
        onProgress: (pct) => setUploadProgress(pct),
      },
      {
        onSuccess: () => {
          toast.success('Photo uploaded successfully!');
          handleReset();
        },
        onError: (err) => {
          toast.error('Upload failed: ' + (err as Error).message);
          setUploadProgress(0);
        },
      }
    );
  };

  return (
    <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-border/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ImagePlus className="w-5 h-5 text-amber" />
          <h2 className="font-display font-semibold text-foreground text-lg">Share a Photo</h2>
        </div>
        {isExpanded && (
          <button
            onClick={handleReset}
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Cancel upload"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="p-6">
        {!isExpanded ? (
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-amber/40 hover:border-amber rounded-xl p-10 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors group bg-amber/5 hover:bg-amber/10"
          >
            <div className="w-14 h-14 rounded-full bg-amber/20 flex items-center justify-center group-hover:bg-amber/30 transition-colors">
              <Upload className="w-6 h-6 text-amber-dark" />
            </div>
            <div className="text-center">
              <p className="font-body font-semibold text-foreground">Drop your photo here</p>
              <p className="text-sm text-muted-foreground font-body mt-0.5">or click to browse — JPG, PNG, WebP up to 10 MB</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex gap-5 flex-col sm:flex-row">
              {preview && (
                <div className="w-full sm:w-48 h-48 rounded-xl overflow-hidden flex-shrink-0 bg-muted">
                  <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
              <div className="flex-1 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="photo-title" className="font-body font-medium">Title <span className="text-muted-foreground font-normal">(optional)</span></Label>
                  <Input
                    id="photo-title"
                    placeholder="Give your photo a title…"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="font-body"
                    maxLength={100}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="photo-desc" className="font-body font-medium">Description <span className="text-muted-foreground font-normal">(optional)</span></Label>
                  <Textarea
                    id="photo-desc"
                    placeholder="Tell the story behind this photo…"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="font-body resize-none h-24"
                    maxLength={500}
                  />
                </div>
              </div>
            </div>

            {isPending && uploadProgress > 0 && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-muted-foreground font-body">
                  <span>Uploading…</span>
                  <span>{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} className="h-1.5" />
              </div>
            )}

            <div className="flex gap-3 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                disabled={isPending}
                className="font-body"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!selectedFile || isPending}
                className="bg-amber hover:bg-amber-dark text-warm-950 font-body font-semibold border-0 min-w-[120px]"
              >
                {isPending ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Uploading…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    Publish
                  </span>
                )}
              </Button>
            </div>
          </form>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileSelect}
        />
      </div>
    </div>
  );
}
