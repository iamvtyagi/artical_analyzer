import { Navbar } from "@/components/Navbar";
import Link from "next/link";
import { BookOpen, Sparkles, Search, CheckCircle } from "lucide-react";

export default function Home() {
  return (
    <>
      <Navbar />
      <div className="flex-1 flex flex-col justify-center bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex flex-col lg:flex-row items-center justify-between gap-12">
          {/* Hero Content */}
          <div className="flex-1 space-y-8 max-w-2xl text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Powered by Google Gemini AI
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-zinc-900 via-zinc-700 to-zinc-500 dark:from-white dark:via-zinc-300 dark:to-zinc-500 bg-clip-text text-transparent leading-tight">
              Create, Search & Summarize Articles
            </h1>
            <p className="text-lg text-zinc-600 dark:text-zinc-400">
              A state-of-the-art content drafting dashboard featuring millisecond Elasticsearch indexing, Redis-cached intelligence, and role-based administration.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link
                href="/login"
                className="w-full sm:w-auto text-center px-8 py-4 rounded-xl bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 font-semibold shadow-lg transition-all"
              >
                Get Started
              </Link>
              <Link
                href="/search"
                className="w-full sm:w-auto text-center px-8 py-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 hover:bg-zinc-100 dark:hover:bg-zinc-900 font-semibold transition-all"
              >
                Search Directory
              </Link>
            </div>
          </div>

          {/* Cards Panel */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
            <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-premium transition-all hover:scale-[1.02]">
              <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-950 dark:text-white inline-block mb-4">
                <Sparkles size={24} />
              </div>
              <h3 className="text-lg font-bold">AI Summarizer</h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">
                Generate descriptive 150-word summaries using the Google Gemini model.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-premium transition-all hover:scale-[1.02]">
              <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-950 dark:text-white inline-block mb-4">
                <Search size={24} />
              </div>
              <h3 className="text-lg font-bold">Elasticsearch</h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">
                Search documents instantly with query keywords and highlighted matches.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-premium transition-all hover:scale-[1.02]">
              <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-950 dark:text-white inline-block mb-4">
                <CheckCircle size={24} />
              </div>
              <h3 className="text-lg font-bold">Redis Caching</h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">
                Save summaries automatically with a 24-hour TTL, accelerating repeated requests.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-premium transition-all hover:scale-[1.02]">
              <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-950 dark:text-white inline-block mb-4">
                <BookOpen size={24} />
              </div>
              <h3 className="text-lg font-bold">Workspace</h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">
                Create, read, edit, and soft-delete articles via a customizable user dashboard.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
