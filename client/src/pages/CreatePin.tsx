import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import { useNavigate } from 'react-router';
import { AlertCircle, ImagePlus, UploadCloud, X } from 'lucide-react';

import { useCreatePin } from '@/features/pins/hooks/usePinMutations';
import { getErrorMessage } from '@/lib/api-error';

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const CreatePin = () => {
  const navigate = useNavigate();
  const createPin = useCreatePin();

  const [title, setTitle] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const previewRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);

  const updatePreview = (file: File | null) => {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }

    const nextUrl = file ? URL.createObjectURL(file) : null;
    previewRef.current = nextUrl;
    setPreview(nextUrl);
  };

  useEffect(() => {
    return () => {
      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
      }
    };
  }, []);

  const resetFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const applyFile = (file: File | undefined) => {
    setFormError(null);

    if (!file) {
      setImage(null);
      updatePreview(null);
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      resetFileInput();
      setImage(null);
      updatePreview(null);
      setFormError('Use a JPG, PNG, or WebP image.');
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      resetFileInput();
      setImage(null);
      updatePreview(null);
      setFormError('Image must be 10 MB or smaller.');
      return;
    }

    setImage(file);
    updatePreview(file);
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    applyFile(event.target.files?.[0]);
  };

  const onClearImage = () => {
    resetFileInput();
    setImage(null);
    updatePreview(null);
    setFormError(null);
  };

  const onDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDragging(false);
    }
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepthRef.current = 0;
    setIsDragging(false);

    if (createPin.isPending) return;
    applyFile(event.dataTransfer.files?.[0]);
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const trimmedTitle = title.trim();

    if (!image) {
      setFormError('Choose an image.');
      return;
    }

    if (trimmedTitle.length > 100) {
      setFormError('Title must be 100 characters or less.');
      return;
    }

    try {
      const pin = await createPin.mutateAsync({
        image,
        title: trimmedTitle || undefined,
      });
      navigate(`/pin/${pin._id}`);
    } catch (error) {
      setFormError(getErrorMessage(error, 'Could not create the pin.'));
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-1 py-6 sm:py-10">
      <header className="mb-7 sm:mb-9">
        <h1
          className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Create a pin
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
          Upload an image and optionally add a title. It will be indexed for AI search
          automatically.
        </p>
      </header>

      <form
        onSubmit={(event) => void onSubmit(event)}
        className="grid gap-6 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:gap-8"
      >
        {/* Drag-and-drop / Preview Zone */}
        <div
          onDragEnter={onDragEnter}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={`relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed transition-all duration-150 sm:min-h-[440px] ${
            preview
              ? 'border-border bg-secondary/70 p-3'
              : isDragging
                ? 'border-accent bg-accent-soft'
                : 'border-border bg-surface hover:border-foreground/30 hover:bg-hover/40'
          }`}
        >
          <input
            ref={fileInputRef}
            id="pin-image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onFileChange}
            disabled={createPin.isPending}
            className="sr-only"
          />

          {preview ? (
            <div className="relative flex h-full w-full items-center justify-center">
              <img
                src={preview}
                alt="Preview"
                className="max-h-[480px] w-full rounded-2xl object-contain"
              />

              {!createPin.isPending && (
                <div className="absolute right-2.5 top-2.5 flex items-center gap-2">
                  <label
                    htmlFor="pin-image"
                    className="cursor-pointer rounded-full border border-border bg-surface/95 px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-sm transition-colors duration-150 hover:bg-hover"
                  >
                    Replace
                  </label>
                  <button
                    type="button"
                    onClick={onClearImage}
                    aria-label="Remove image"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-surface/95 text-foreground shadow-sm transition-colors duration-150 hover:bg-hover"
                  >
                    <X size={15} />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <label
              htmlFor="pin-image"
              className="flex h-full w-full cursor-pointer flex-col items-center justify-center px-6 py-12 text-center"
            >
              <div
                className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors duration-150 ${
                  isDragging
                    ? 'border-accent/30 bg-surface text-accent'
                    : 'border-border bg-secondary text-muted-foreground'
                }`}
              >
                {isDragging ? <UploadCloud size={26} /> : <ImagePlus size={25} />}
              </div>

              <p
                className="text-lg font-bold tracking-tight text-foreground"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isDragging ? 'Drop your image here' : 'Drag & drop an image'}
              </p>

              <p className="mt-1.5 text-sm text-muted-foreground">
                or{' '}
                <span className="font-medium text-accent underline underline-offset-2">
                  browse files
                </span>
              </p>

              <p className="mt-5 rounded-full border border-border bg-secondary/70 px-3.5 py-1 text-xs font-medium text-muted-foreground">
                JPG, PNG, or WebP · Max 10 MB
              </p>
            </label>
          )}
        </div>

        {/* Form Details */}
        <div className="flex flex-col justify-between gap-6 rounded-3xl border border-border bg-surface p-6 shadow-xs sm:p-8">
          <div className="space-y-5">
            <div>
              <div className="flex items-baseline justify-between">
                <label htmlFor="pin-title" className="text-sm font-semibold text-foreground">
                  Title <span className="font-normal text-muted-foreground">(optional)</span>
                </label>
                <span
                  className={`text-xs font-medium tabular-nums ${
                    title.trim().length > 100 ? 'text-destructive' : 'text-muted-foreground'
                  }`}
                >
                  {title.length} / 100
                </span>
              </div>

              <input
                id="pin-title"
                type="text"
                value={title}
                maxLength={100}
                disabled={createPin.isPending}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Give your pin a short title"
                className="mt-2 h-12 w-full rounded-xl border border-border bg-secondary/50 px-4 text-[15px] text-foreground placeholder:text-muted-foreground transition-colors duration-150 focus:border-accent/70 focus:bg-surface focus:outline-none disabled:opacity-60"
              />
            </div>

            {image && (
              <div className="rounded-xl border border-border/80 bg-secondary/50 px-4 py-3 text-xs text-muted-foreground">
                <p className="truncate font-medium text-foreground">{image.name}</p>
                <p className="mt-0.5">{(image.size / (1024 * 1024)).toFixed(2)} MB</p>
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-accent-soft px-4 py-3 text-sm font-medium text-destructive"
              >
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {createPin.isPending && (
              <div className="space-y-2" aria-live="polite">
                <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                  <span>Uploading pin…</span>
                  <span>Please wait</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div className="animate-progress-slide h-full w-1/3 rounded-full bg-accent" />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={createPin.isPending}
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-6 text-[15px] font-semibold text-accent-foreground transition-colors duration-150 hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-65"
          >
            {createPin.isPending && (
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
              />
            )}
            {createPin.isPending ? 'Publishing…' : 'Publish pin'}
          </button>
        </div>
      </form>
    </section>
  );
};

export default CreatePin;
