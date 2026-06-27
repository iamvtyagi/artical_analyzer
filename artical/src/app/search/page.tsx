"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/Toast";
import { Navbar } from "@/components/Navbar";
import { Search, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";

interface SearchResult {
  id: string;
  title: string;
  content: string;
  authorId: string;
  isDeleted: boolean;
  highlight?: {
    title?: string[];
    content?: string[];
  };
}

export default function SearchPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (query.trim() === "") {
      setResults([]);
      return;
    }

    const delayDebounceFn = setTimeout(() => {
      performSearch();
    }, 450);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const performSearch = async () => {
    setSearching(true);
    try {
      const res = await axios.get(`/api/search?q=${encodeURIComponent(query)}`);
      setResults(res.data.results || []);
    } catch (err: any) {
      console.error("Search query call error:", err);
      toast(
        err.response?.data?.error || "Search failed. Verify Elasticsearch is online.",
        "error"
      );
    } finally {
      setSearching(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="flex-1 max-w-5xl mx-auto px-4 py-10 w-full font-sans">
        <div className="space-y-6 text-center max-w-2xl mx-auto mb-12">
          <h1 className="text-4xl font-extrabold tracking-tight">Search Articles</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Query the entire article database instantly using Elasticsearch.
          </p>

          <div className="relative max-w-xl mx-auto">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search titles or content keywords..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-12 pr-12 py-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-500 shadow-premium transition-all text-base"
            />
            {searching && (
              <Loader2
                className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-zinc-400"
                size={20}
              />
            )}
          </div>
        </div>

        <div className="space-y-6">
          {query.trim() !== "" && !searching && results.length === 0 && (
            <div className="text-center py-12 text-zinc-500">
              No matching articles found for "{query}".
            </div>
          )}

          {results.map((result) => {
            const hasHighlightedTitle =
              result.highlight?.title && result.highlight.title.length > 0;
            const hasHighlightedContent =
              result.highlight?.content && result.highlight.content.length > 0;

            return (
              <div
                key={result.id}
                className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-premium hover:shadow-premium-hover transition-all"
              >
                <div className="space-y-3">
                  {hasHighlightedTitle ? (
                    <h2
                      className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white"
                      dangerouslySetInnerHTML={{ __html: result.highlight!.title![0] }}
                    />
                  ) : (
                    <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                      {result.title}
                    </h2>
                  )}

                  {hasHighlightedContent ? (
                    <div className="space-y-1">
                      {result.highlight!.content!.map((snippet, idx) => (
                        <p
                          key={idx}
                          className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed"
                          dangerouslySetInnerHTML={{ __html: `... ${snippet} ...` }}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                      {result.content}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800 pt-4 mt-4">
                  <span className="text-xs text-zinc-450 dark:text-zinc-500">
                    Document ID: {result.id}
                  </span>
                  <Link
                    href={`/articles/${result.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-950 dark:text-white hover:underline"
                  >
                    Read Article
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
