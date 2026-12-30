import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";

const PrivacyPage = () => {
  return (
    <div className="mx-auto max-w-3xl space-y-8 py-8 sm:py-12">
      <div>
        <Link
          to="/"
          className="mb-6 inline-flex h-10 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors duration-150 hover:bg-foreground hover:text-background"
        >
          <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
          Back
        </Link>

        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground">
          Legal
        </p>
        <h1 className="font-display text-4xl font-extrabold tracking-[-0.04em] text-foreground sm:text-5xl">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          How PinVerse collects, uses, and protects your data.
        </p>
      </div>

      <section className="space-y-4 rounded-[var(--radius-card)] border border-border bg-background p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-foreground">
          Account &amp; Profile
        </h2>
        <p className="text-sm leading-7 text-muted-foreground">
          When you sign in with Google, PinVerse stores your name, email
          address, profile photo, and chosen username to run your account and
          attribute pins and boards you create.
        </p>
      </section>

      <section className="space-y-4 rounded-[var(--radius-card)] border border-border bg-background p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-foreground">
          Likes, Views &amp; Feed Personalisation
        </h2>
        <p className="text-sm leading-7 text-muted-foreground">
          When you are signed in, PinVerse records pins you save, like, and view
          to shape your personalised home feed. Pin view records automatically
          expire after 30 days.
        </p>
        <p className="text-sm leading-7 text-muted-foreground">
          If you delete a pin, all associated likes, views, and board saves for
          that pin are permanently deleted as well.
        </p>
      </section>

      <section className="space-y-4 rounded-[var(--radius-card)] border border-border bg-background p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-foreground">
          Followers &amp; Following Lists
        </h2>
        <p className="text-sm leading-7 text-muted-foreground">
          By default, your follower and following lists are public. You can set
          them to private in Settings so only you can view them. Follower and
          following counts remain visible to everyone, and you may still appear
          in other people&apos;s public lists.
        </p>
      </section>

      <section className="space-y-4 rounded-[var(--radius-card)] border border-border bg-background p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-foreground">
          Uploads &amp; Moderation
        </h2>
        <p className="text-sm leading-7 text-muted-foreground">
          Images you upload have photo metadata stripped before storage and are
          checked automatically for safety. Embeddings are generated from your
          pins to power visual and text search.
        </p>
      </section>
    </div>
  );
};

export default PrivacyPage;
