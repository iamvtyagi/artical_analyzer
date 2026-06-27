"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/Toast";
import { Navbar } from "@/components/Navbar";
import { Users, FileText, Search, Filter, Shield, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";

interface UserItem {
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface ArticleItem {
  _id: string;
  title: string;
  createdAt: string;
  authorId: {
    _id: string;
    name: string;
    email: string;
  };
}

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [users, setUsers] = useState<UserItem[]>([]);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingArticles, setLoadingArticles] = useState(true);

  // Filters
  const [titleQuery, setTitleQuery] = useState("");
  const [authorFilter, setAuthorFilter] = useState("");

  const fetchUsers = async () => {
    try {
      const res = await axios.get("/api/admin/users");
      setUsers(res.data.users || []);
    } catch (err: any) {
      console.error("Fetch users admin error:", err);
      toast("Failed to load users list.", "error");
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchArticles = async () => {
    setLoadingArticles(true);
    try {
      let url = "/api/admin/articles?";
      if (titleQuery) url += `title=${encodeURIComponent(titleQuery)}&`;
      if (authorFilter) url += `authorId=${encodeURIComponent(authorFilter)}&`;
      const res = await axios.get(url);
      setArticles(res.data.articles || []);
    } catch (err: any) {
      console.error("Fetch articles admin error:", err);
      toast("Failed to load articles list.", "error");
    } finally {
      setLoadingArticles(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push("/login");
      } else if (user.role !== "Admin") {
        router.push("/dashboard");
      } else {
        fetchUsers();
        fetchArticles();
      }
    }
  }, [user, authLoading]);

  // Refetch articles when filter conditions change
  useEffect(() => {
    if (user && user.role === "Admin") {
      fetchArticles();
    }
  }, [titleQuery, authorFilter]);

  if (authLoading) {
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
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full font-sans space-y-10">
        <div className="flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-6">
          <div className="p-2.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-md">
            <Shield size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Admin Console</h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
              Review and manage system users and active articles.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Users Table Card */}
          <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-premium space-y-6">
            <div className="flex items-center gap-2">
              <Users className="text-zinc-500" size={20} />
              <h2 className="text-xl font-bold tracking-tight">Users List</h2>
            </div>

            {loadingUsers ? (
              <div className="flex justify-center py-8">
                <Loader2 className="animate-spin text-zinc-400" size={24} />
              </div>
            ) : users.length === 0 ? (
              <p className="text-zinc-500 text-center py-8 text-sm">No registered users.</p>
            ) : (
              <div className="overflow-x-auto border border-zinc-150 dark:border-zinc-800 rounded-xl">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 border-b border-zinc-150 dark:border-zinc-800">
                      <th className="p-4 font-semibold">Name</th>
                      <th className="p-4 font-semibold">Email</th>
                      <th className="p-4 font-semibold">Role</th>
                      <th className="p-4 font-semibold">Joined Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr
                        key={u._id}
                        className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/50 transition-colors"
                      >
                        <td className="p-4 font-medium">{u.name}</td>
                        <td className="p-4 text-zinc-550 dark:text-zinc-400">{u.email}</td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-semibold ${
                              u.role === "Admin"
                                ? "bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400"
                                : "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400"
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="p-4 text-zinc-500">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Articles Table Card */}
          <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-premium space-y-6">
            <div className="flex items-center gap-2">
              <FileText className="text-zinc-500" size={20} />
              <h2 className="text-xl font-bold tracking-tight">Articles Directory</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-150 dark:border-zinc-800">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  size={16}
                />
                <input
                  type="text"
                  placeholder="Filter by title..."
                  value={titleQuery}
                  onChange={(e) => setTitleQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs focus:outline-none focus:ring-1 focus:ring-zinc-500 transition-all font-sans"
                />
              </div>

              <div className="relative">
                <Filter
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  size={16}
                />
                <select
                  value={authorFilter}
                  onChange={(e) => setAuthorFilter(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs focus:outline-none focus:ring-1 focus:ring-zinc-500 transition-all font-sans appearance-none"
                >
                  <option value="">All Authors</option>
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loadingArticles ? (
              <div className="flex justify-center py-8">
                <Loader2 className="animate-spin text-zinc-400" size={24} />
              </div>
            ) : articles.length === 0 ? (
              <p className="text-zinc-500 text-center py-8 text-sm">
                No active articles matched filters.
              </p>
            ) : (
              <div className="overflow-x-auto border border-zinc-150 dark:border-zinc-800 rounded-xl">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 border-b border-zinc-150 dark:border-zinc-800">
                      <th className="p-4 font-semibold">Title</th>
                      <th className="p-4 font-semibold">Author</th>
                      <th className="p-4 font-semibold">Created Date</th>
                      <th className="p-4 font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {articles.map((art) => (
                      <tr
                        key={art._id}
                        className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/50 transition-colors"
                      >
                        <td className="p-4 font-medium line-clamp-1 max-w-[140px]">
                          {art.title}
                        </td>
                        <td className="p-4">
                          <div className="flex flex-col">
                            <span className="font-semibold text-xs text-zinc-900 dark:text-white">
                              {art.authorId?.name || "Unknown Author"}
                            </span>
                            <span className="text-[10px] text-zinc-400">
                              {art.authorId?.email}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 text-zinc-550 dark:text-zinc-450">
                          {new Date(art.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-4">
                          <Link
                            href={`/articles/${art._id}`}
                            className="text-xs font-semibold text-zinc-950 dark:text-white inline-flex items-center gap-1 hover:underline"
                          >
                            Read <ArrowRight size={12} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
