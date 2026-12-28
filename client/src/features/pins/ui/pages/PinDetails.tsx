import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Download, ExternalLink, Link2, Trash2 } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { usePins } from "@/features/pins/hooks/usePins";
import PinGrid from "@/features/pins/ui/components/PinGrid";

const actionClass =
  "inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-hover";

const PinDetails = () => {
  const { pinId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { current, similar, pinLoading, error, loadPin, removePin } = usePins();
  const [copiedId, setCopiedId] = useState("");

  useEffect(() => {
    if (pinId) loadPin(pinId);
    window.scrollTo(0, 0);
  }, [pinId, loadPin]);

  if (pinLoading || (!current && !error)) {
    return <p className="p-6 text-center">Loading...</p>;
  }
  if (!current || current._id !== pinId) {
    return <p className="p-6 text-center">{error ?? "Pin not found"}</p>;
  }

  const isOwner = user?._id === current.userId;
  const orientation =
    current.width === current.height
      ? "Square"
      : current.width > current.height
        ? "Landscape"
        : "Portrait";

  const details = [
    [
      "Uploaded",
      new Date(current.createdAt).toLocaleDateString(undefined, {
        dateStyle: "medium",
      }),
    ],
    ["Size", `${current.width} × ${current.height}`],
    ["Orientation", orientation],
    ...(isOwner ? [["Search status", current.embeddingStatus]] : []),
  ];

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedId(current._id);
    } catch {
      alert("Could not copy the link.");
    }
  };

  const onDelete = async () => {
    if (!confirm("Delete this pin?")) return;
    try {
      await removePin(current._id);
      navigate("/", { replace: true });
    } catch {
      alert("Could not delete the pin.");
    }
  };

  return (
    <div className="py-4">
      <button onClick={() => navigate(-1)} className={`${actionClass} mb-4`}>
        <ArrowLeft size={16} /> Back
      </button>

      <article className="mx-auto grid max-w-5xl gap-6 rounded-3xl border border-border p-4 md:grid-cols-[3fr_2fr]">
        <img
          src={current.imageUrl}
          alt={current.title || "Pin"}
          width={current.width}
          height={current.height}
          className="mx-auto h-auto max-h-[75vh] w-auto max-w-full rounded-2xl"
        />

        <div className="flex flex-col gap-5">
          {current.title && (
            <h1 className="text-2xl font-bold">{current.title}</h1>
          )}

          <dl className="divide-y divide-border text-sm">
            {details.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-2.5">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium capitalize">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap gap-2">
            <a
              href={current.imageUrl.replace(
                "/upload/",
                "/upload/fl_attachment/",
              )}
              className={actionClass}
            >
              <Download size={16} /> Download
            </a>
            <button onClick={copyLink} className={actionClass}>
              <Link2 size={16} />{" "}
              {copiedId === current._id ? "Copied" : "Copy link"}
            </button>
            <a
              href={current.imageUrl}
              target="_blank"
              rel="noreferrer"
              className={actionClass}
            >
              <ExternalLink size={16} /> Full image
            </a>
            {isOwner && (
              <button
                onClick={onDelete}
                className={`${actionClass} text-destructive`}
              >
                <Trash2 size={16} /> Delete
              </button>
            )}
          </div>
        </div>
      </article>

      {similar.length > 0 && (
        <section className="mt-8">
          <h2 className="text-center text-lg font-semibold">More like this</h2>
          <PinGrid pins={similar} />
        </section>
      )}
    </div>
  );
};

export default PinDetails;
