import { Link, useNavigate } from "react-router";
import { ArrowLeft, ArrowUpRight, Home } from "lucide-react";

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-6 text-black">
      {/* Top Navigation */}
      <div className="absolute left-0 right-0 top-0 flex items-center justify-between border-b border-black/10 px-6 py-5 sm:px-12">
        <Link to="/" className="text-lg font-bold tracking-tighter">
          PINVERSE<span className="text-black/30">.</span>
        </Link>

        <span className="text-xs font-medium uppercase tracking-[0.2em] text-black/40">
          Error 404
        </span>
      </div>

      {/* Main Content */}
      <section className="w-full max-w-4xl py-24 text-center">
        {/* Error Label */}
        <div className="mb-8 flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-black/30" />
          <span className="text-xs font-semibold uppercase tracking-[0.3em] text-black/50">
            Page Not Found
          </span>
          <span className="h-px w-8 bg-black/30" />
        </div>

        {/* Huge 404 */}
        <h1 className="select-none text-[150px] font-black leading-[0.8] tracking-widest sm:text-[220px] md:text-[280px]">
          404<span className="text-black/20">.</span>
        </h1>

        {/* Message */}
        <div className="mx-auto mt-12 max-w-md">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Well, this is awkward.
          </h2>

          <p className="mt-4 text-sm leading-7 text-black/50 sm:text-base">
            The page you're looking for doesn't exist or has been moved. Let's
            get you back on track.
          </p>
        </div>

        {/* Actions */}
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="group flex w-full items-center justify-center gap-3 bg-black px-7 py-4 text-sm font-medium text-white transition-all duration-300 hover:bg-black/80 sm:w-auto"
          >
            <Home size={16} />
            Back to Home
            <ArrowUpRight
              size={16}
              className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </Link>

          <button
            onClick={() => navigate(-1)}
            className="flex w-full items-center justify-center gap-3 border border-black/15 px-7 py-4 text-sm font-medium text-black transition-all duration-300 hover:border-black hover:bg-black hover:text-white sm:w-auto"
          >
            <ArrowLeft size={16} />
            Go Back
          </button>
        </div>
      </section>

      {/* Bottom Footer */}
      <footer className="absolute bottom-0 left-0 right-0 flex flex-col items-center justify-between gap-3 border-t border-black/10 px-6 py-5 text-[10px] font-medium uppercase tracking-[0.2em] text-black/40 sm:flex-row sm:px-12">
        <span>© {new Date().getFullYear()} YOURBRAND</span>
        <span>Lost? It happens.</span>
        <span>HTTP STATUS — 404</span>
      </footer>
    </main>
  );
};

export default NotFoundPage;
