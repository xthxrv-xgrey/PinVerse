import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { useNavigate } from "react-router";
import { usePins } from "@/features/pins/hooks/usePins";
import {
  ImagePlus,
  Upload,
  X,
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
} from "lucide-react";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 10 * 1024 * 1024;

const CreatePin = () => {
  const { addPin, saving } = usePins();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFile = (picked?: File) => {
    if (!picked) return;

    if (!TYPES.includes(picked.type) || picked.size > MAX_SIZE) {
      setError("Choose a JPG, PNG or WebP image under 10 MB.");
      return;
    }

    setError("");
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  };

  const pickFile = (e: ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files?.[0]);
    e.target.value = "";
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const removeImage = () => {
    setFile(null);
    setPreview("");
    setError("");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();

    if (!file) {
      setError("Please select an image first.");
      return;
    }

    const form = new FormData();
    form.append("image", file);
    form.append("title", title.trim());

    try {
      setError("");
      const pin = await addPin(form);
      navigate(`/pin/${pin._id}`);
    } catch {
      setError("Something went wrong. Please try again.");
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-0 h-96 w-96 rounded-full bg-red-100/50 blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-orange-100/40 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:py-16">
        {/* Header */}
        <header className="mb-10 flex items-center justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-accent">
              <Sparkles size={16} />
              YOUR CREATIVE SPACE
            </div>

            <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
              Create something
              <span className="block text-accent">beautiful.</span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
              Every great idea deserves a place to live. Upload your inspiration
              and share it with the world.
            </p>
          </div>

          <div className="hidden h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent sm:flex">
            <ImagePlus size={27} />
          </div>
        </header>

        {/* Main editor */}
        <form
          onSubmit={submit}
          className="grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]"
        >
          {/* Upload panel */}
          <section className="rounded-[28px] border border-border bg-white/80 p-3 shadow-[0_20px_70px_-35px_rgba(0,0,0,0.18)] backdrop-blur-xl sm:p-5">
            <div className="mb-4 flex items-center justify-between px-2 pt-2">
              <div>
                <h2 className="text-lg font-bold">Your masterpiece</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Upload an image to get started
                </p>
              </div>

              <span className="rounded-full bg-accent-soft px-3 py-1.5 text-xs font-bold text-accent">
                STEP 01
              </span>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => !preview && inputRef.current?.click()}
              className={`relative flex min-h-100 cursor-pointer items-center justify-center overflow-hidden rounded-[22px] border-2 border-dashed transition-all duration-300 sm:min-h-125
                ${
                  dragging
                    ? "scale-[0.99] border-accent bg-accent-soft"
                    : preview
                      ? "border-transparent bg-zinc-100"
                      : "border-zinc-200 bg-[#fafafa] hover:border-accent/50 hover:bg-accent-soft/30"
                }`}
            >
              <input
                ref={inputRef}
                type="file"
                accept={TYPES.join(",")}
                onChange={pickFile}
                className="hidden"
              />

              {preview ? (
                <>
                  <img
                    src={preview}
                    alt="Pin preview"
                    className="absolute inset-0 h-full w-full object-contain"
                  />

                  <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-white/90 px-3 py-2 text-xs font-semibold shadow-lg backdrop-blur">
                    <CheckCircle2 size={15} className="text-green-600" />
                    Image ready
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeImage();
                    }}
                    className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-zinc-700 shadow-lg transition hover:bg-red-50 hover:text-accent"
                    aria-label="Remove image"
                  >
                    <X size={19} />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      inputRef.current?.click();
                    }}
                    className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-white px-4 py-3 text-xs font-bold shadow-lg transition hover:bg-accent hover:text-white"
                  >
                    <ImageIcon size={15} />
                    Change image
                  </button>
                </>
              ) : (
                <div className="flex max-w-xs flex-col items-center px-6 text-center">
                  <div
                    className={`mb-7 flex h-24 w-24 items-center justify-center rounded-[28px] bg-white shadow-xl shadow-zinc-200/60 transition-transform ${dragging ? "scale-110 -rotate-6" : ""}`}
                  >
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                      <Upload size={29} strokeWidth={1.8} />
                    </div>
                  </div>

                  <h3 className="text-xl font-bold tracking-tight">
                    {dragging
                      ? "Drop it like it's hot!"
                      : "Bring your vision to life"}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    Drag and drop your image here, or browse files from your
                    device.
                  </p>

                  <span className="mt-7 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-200 transition hover:-translate-y-0.5 hover:bg-accent-hover">
                    <ImagePlus size={17} />
                    Choose an image
                  </span>

                  <div className="mt-8 flex items-center gap-3 text-[11px] font-medium text-zinc-400">
                    <span>JPG</span>
                    <span className="h-1 w-1 rounded-full bg-zinc-300" />
                    <span>PNG</span>
                    <span className="h-1 w-1 rounded-full bg-zinc-300" />
                    <span>WEBP</span>
                    <span className="h-1 w-1 rounded-full bg-zinc-300" />
                    <span>MAX 10 MB</span>
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                <X size={17} />
                {error}
              </div>
            )}
          </section>

          {/* Details panel */}
          <section className="lg:sticky lg:top-8">
            <div className="rounded-[28px] border border-border bg-white/85 p-6 shadow-[0_20px_70px_-35px_rgba(0,0,0,0.15)] backdrop-blur-xl sm:p-8">
              <div className="mb-8">
                <span className="text-xs font-bold tracking-[0.18em] text-accent">
                  MAKE IT YOURS
                </span>

                <h2 className="mt-2 text-2xl font-black tracking-tight">
                  Pin details
                </h2>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Give your creation a name. Make it memorable.
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <label htmlFor="pin-title" className="text-sm font-bold">
                      Pin title
                    </label>
                    <span className="text-xs text-muted-foreground">
                      Optional
                    </span>
                  </div>

                  <input
                    id="pin-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={100}
                    placeholder="Give your pin a name..."
                    className="w-full rounded-2xl border border-border bg-[#fafafa] px-4 py-4 text-sm outline-none transition placeholder:text-zinc-400 focus:border-accent focus:bg-white focus:ring-4 focus:ring-accent/10"
                  />

                  <div className="mt-2 text-right text-[11px] text-muted-foreground">
                    {title.length}/100
                  </div>
                </div>

                {/* Preview summary */}
                <div className="rounded-2xl bg-surface p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-accent">
                      <ImageIcon size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold">Image details</p>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {file ? file.name : "No image selected yet"}
                      </p>
                    </div>

                    {file && (
                      <CheckCircle2
                        size={19}
                        className="shrink-0 text-green-600"
                      />
                    )}
                  </div>

                  {file && (
                    <div className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                      <span className="mx-2">·</span>
                      {file.type.split("/")[1].toUpperCase()}
                    </div>
                  )}
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={!file || saving}
                  className="group flex w-full items-center justify-center gap-3 rounded-full bg-accent px-6 py-4 text-sm font-bold text-white shadow-xl shadow-red-200/50 transition-all duration-300 hover:-translate-y-1 hover:bg-accent-hover hover:shadow-2xl hover:shadow-red-200/60 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:translate-y-0"
                >
                  {saving ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Publishing your pin...
                    </>
                  ) : (
                    <>
                      Create your pin
                      <ArrowUpRight
                        size={19}
                        className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                      />
                    </>
                  )}
                </button>

                <p className="text-center text-xs leading-5 text-muted-foreground">
                  Your creativity deserves to be seen.
                  <br />
                  Ready to share something amazing?
                </p>
              </div>
            </div>

            {/* Bottom decoration */}
            <div className="mt-5 flex items-center justify-center gap-2 text-xs font-medium text-muted-foreground">
              <Sparkles size={14} className="text-accent" />
              Made for people who love beautiful things.
            </div>
          </section>
        </form>
      </div>
    </main>
  );
};

export default CreatePin;
