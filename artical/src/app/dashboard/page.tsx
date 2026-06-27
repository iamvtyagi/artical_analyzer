"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/Toast";
import { Navbar } from "@/components/Navbar";
import { FileText, Plus, Edit2, Trash2, Calendar, Loader2 } from "lucide-react";

interface Article {
  _id: string;
  title: string;
  content: string;
  createdAt: string;
}

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [articles, setArticles] = useState<Article[]>([]);
  const [fetching, setFetching] = useState(true);

  const fetchArticles = async () => {
    try {
      const res = await axios.get("/api/articles");
      setArticles(res.data.articles || []);
    } catch (err: any) {
      console.error("Fetch articles error:", err);
      toast("Failed to load articles.", "error");
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else if (user.role === "Admin") {
        router.push("/admin");
      } else {
        fetchArticles();
      }
    }
  }, [user, loading]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this article? This performs a soft-delete.")) return;
    try {
      await axios.delete(`/api/articles/${id}`);
      toast("Article deleted successfully.", "success");
      setArticles((prev) => prev.filter((a) => a._id !== id));
    } catch (err: any) {
      console.error("Delete article client error:", err);
      toast(err.response?.data?.error || "Failed to delete article.", "error");
    }
  };

  if (loading || fetching) {
    return (
      <>
        <Navbar />
        <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-6">
          <div className="h-10 w-48 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-48 bg-zinc-200 dark:bg-zinc-800 rounded-2xl animate-pulse"
              ></div>
            ))}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Your Workspace</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
              Create, manage, and generate summaries for your articles
            </p>
          </div>
          <Link
            href="/articles/create"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 font-semibold shadow transition-colors"
          >
            <Plus size={16} />
            Create Article
          </Link>
        </div>

        {articles.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl">
            <FileText className="mx-auto text-zinc-400 mb-4" size={48} />
            <h3 className="text-lg font-bold">No articles yet</h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
              Get started by writing your first article.
            </p>
            <Link
              href="/articles/create"
              className="inline-flex items-center gap-2 px-4 py-2 mt-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-950 text-sm font-semibold transition-colors"
            >
              Write First Article
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <div
                key={article._id}
                className="flex flex-col justify-between p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-premium hover:shadow-premium-hover transition-all group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Calendar size={13} />
                      {new Date(article.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white line-clamp-2">
                    {article.title}
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3 whitespace-pre-wrap">
                    {article.content}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800 pt-4 mt-6">
                  <Link
                    href={`/articles/${article._id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-950 dark:text-white hover:underline"
                  >
                    View Details
                  </Link>

                  <div className="flex items-center gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link
                      href={`/articles/${article._id}?mode=edit`}
                      className="p-2 text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit2 size={15} />
                    </Link>
                    <button
                      onClick={() => handleDelete(article._id)}
                      className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
