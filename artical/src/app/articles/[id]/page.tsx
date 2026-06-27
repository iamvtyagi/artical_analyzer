"use client";

import { useEffect, useState, use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/Toast";
import { Navbar } from "@/components/Navbar";
import { ArrowLeft, Edit2, Loader2, Sparkles, Save, X, Calendar, RefreshCcw } from "lucide-react";
import { useForm } from "react-hook-form";

interface Article {
  _id: string;
  title: string;
  content: string;
  authorId: string;
  createdAt: string;
}

export default function ArticleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [article, setArticle] = useState<Article | null>(null);
  const [fetching, setFetching] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Summary state
  const [summary, setSummary] = useState<string | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summarySource, setSummarySource] = useState<"cache" | "api" | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const fetchArticle = async () => {
    try {
      const res = await axios.get(`/api/articles/${id}`);
      setArticle(res.data.article);
      reset({
        title: res.data.article.title,
        content: res.data.article.content,
      });
    } catch (err: any) {
      console.error("Fetch article details client error:", err);
      toast(err.response?.data?.error || "Failed to load article.", "error");
      router.push("/dashboard");
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push("/login");
      } else {
        fetchArticle();
      }
    }
  }, [id, user, authLoading]);

  useEffect(() => {
    if (searchParams.get("mode") === "edit") {
      setIsEditing(true);
    }
  }, [searchParams]);

  const handleGenerateSummary = async () => {
    setSummaryLoading(true);
    try {
      const res = await axios.post(`/api/articles/${id}/summarize`);
      setSummary(res.data.summary);
      setSummarySource(res.data.source);
      toast("AI Summary loaded successfully!", "success");
    } catch (err: any) {
      console.error("Summarization call error:", err);
      toast(err.response?.data?.error || "Failed to generate AI summary.", "error");
    } finally {
      setSummaryLoading(false);
    }
  };

  const onUpdateSubmit = async (data: any) => {
    setSaving(true);
    try {
      const res = await axios.put(`/api/articles/${id}`, data);
      toast("Article updated and indexed successfully.", "success");
      setArticle(res.data.article);
      setSummary(null);
      setSummarySource(null);
      setIsEditing(false);
      router.replace(`/articles/${id}`);
    } catch (err: any) {
      console.error("Update article client error:", err);
      toast(err.response?.data?.error || "Failed to update article.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || fetching) {
    return (
      <>
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="animate-spin text-zinc-500" size={32} />
        </div>
      </>
    );
  }

  if (!article) return null;

  const isAuthor = user && article.authorId === user.id;

  return (
    <>
      <Navbar />
      <div className="flex-1 max-w-4xl mx-auto px-4 py-10 w-full font-sans">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft size={16} />
          Go Back
        </button>

        {isEditing ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <h1 className="text-3xl font-extrabold tracking-tight">Edit Article</h1>
              <button
                onClick={() => {
                  setIsEditing(false);
                  router.replace(`/articles/${id}`);
                }}
                className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onUpdateSubmit)} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Title
                </label>
                <input
                  type="text"
                  {...register("title", { required: "Title is required" })}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-zinc-500 transition-all font-sans"
                />
                {errors.title && (
                  <span className="text-xs text-red-500 font-medium">
                    {errors.title.message as string}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Content
                </label>
                <textarea
                  rows={12}
                  {...register("content", { required: "Content is required" })}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-zinc-500 transition-all font-sans resize-y leading-relaxed"
                ></textarea>
                {errors.content && (
                  <span className="text-xs text-red-500 font-medium">
                    {errors.content.message as string}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3.5 rounded-xl font-semibold bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-950 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <>
                      <Save size={18} /> Save Changes
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    router.replace(`/articles/${id}`);
                  }}
                  className="px-6 py-3.5 rounded-xl font-semibold border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="space-y-4">
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-tight">
                  {article.title}
                </h1>
                <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                  <Calendar size={14} />
                  <span>
                    Published on {new Date(article.createdAt).toLocaleDateString()}
                  </span>
                  {isAuthor && (
                    <span className="text-emerald-600 dark:text-emerald-400 ml-2">
                      (Your Article)
                    </span>
                  )}
                </div>
              </div>

              <div className="text-zinc-700 dark:text-zinc-300 text-base leading-relaxed whitespace-pre-wrap font-sans border-t border-zinc-200 dark:border-zinc-800 pt-6">
                {article.content}
              </div>
            </div>

            <div className="space-y-6">
              {isAuthor && (
                <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-premium space-y-4">
                  <h3 className="text-sm font-bold tracking-wider uppercase text-zinc-400">
                    Workspace Actions
                  </h3>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-sm font-semibold transition-colors"
                  >
                    <Edit2 size={16} />
                    Edit Content
                  </button>
                </div>
              )}

              <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-premium space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold tracking-wider uppercase text-zinc-400 flex items-center gap-1.5">
                    <Sparkles size={16} className="text-emerald-500" />
                    AI Summary
                  </h3>
                  {summarySource && (
                    <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-zinc-150 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                      {summarySource === "cache" ? "Cached" : "Generated"}
                    </span>
                  )}
                </div>

                {summary ? (
                  <div className="space-y-4">
                    <p className="text-sm text-zinc-750 dark:text-zinc-350 leading-relaxed italic bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-100 dark:border-zinc-850">
                      {summary}
                    </p>
                    <button
                      onClick={handleGenerateSummary}
                      disabled={summaryLoading}
                      className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-900 rounded-lg transition-colors border border-transparent hover:border-zinc-200 dark:hover:border-zinc-800"
                    >
                      <RefreshCcw
                        size={13}
                        className={summaryLoading ? "animate-spin" : ""}
                      />
                      Regenerate Summary
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Summarize the article details in less than 150 words using AI.
                    </p>
                    <button
                      onClick={handleGenerateSummary}
                      disabled={summaryLoading}
                      className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2 shadow transition-all disabled:opacity-50"
                    >
                      {summaryLoading ? (
                        <Loader2 className="animate-spin" size={16} />
                      ) : (
                        <>
                          <Sparkles size={16} />
                          Generate Summary
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
