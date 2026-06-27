"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/Toast";
import { Navbar } from "@/components/Navbar";
import { Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function CreateArticlePage() {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading]);

  const onSubmit = async (data: any) => {
    setSubmitting(true);
    try {
      await axios.post("/api/articles", data);
      toast("Article published and indexed successfully!", "success");
      router.push("/dashboard");
    } catch (err: any) {
      console.error("Create article form error:", err);
      toast(err.response?.data?.error || "Failed to create article.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="animate-spin text-zinc-500" size={32} />
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="flex-1 max-w-3xl mx-auto px-4 py-10 w-full">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-650 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white mb-6 transition-colors font-sans"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight font-sans">
              Write Article
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1 font-sans">
              Draft your article, save it, and index it instantly for search.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 font-sans">
                Title
              </label>
              <input
                type="text"
                placeholder="Enter a descriptive title..."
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
              <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 font-sans">
                Content
              </label>
              <textarea
                placeholder="Start writing your article details here..."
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

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-xl font-semibold bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-950 flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-md font-sans"
            >
              {submitting ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                "Publish Article"
              )}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
