"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Post = {
  id: number;
  title: string;
  body: string;
  author: string;
  tags?: string[];
};

type DummyJsonPost = {
  id: number;
  title: string;
  body: string;
  userId: number;
  tags?: string[];
};

type DummyJsonResponse = {
  posts: DummyJsonPost[];
};

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const abortController = new AbortController();

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          "https://dummyjson.com/posts?limit=30&select=title,body,userId,tags",
          { signal: abortController.signal }
        );
        if (!response.ok) {
          throw new Error("Failed to load posts");
        }

        const data = (await response.json()) as DummyJsonResponse;
        const normalizedPosts: Post[] = data.posts.map((post) => ({
          id: post.id,
          title: post.title,
          body: post.body,
          author: `User ${post.userId}`,
          tags: post.tags ?? [],
        }));

        setPosts(normalizedPosts);
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          return;
        }
        setError((err as Error).message ?? "Something went wrong");
      } finally {
        setLoading(false);
      }
    }

    loadData();

    return () => {
      abortController.abort();
    };
  }, []);

  const filteredPosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return posts;
    }

    return posts.filter((post) =>
      post.title.toLowerCase().includes(normalizedQuery)
    );
  }, [posts, query]);

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 px-6 py-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-center">
        <input
          type="search"
          placeholder="Search by title..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm focus:border-black focus:outline-none focus:ring-2 focus:ring-black/20 sm:w-64"
        />
      </header>

      {loading && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Loading posts...
        </p>
      )}

      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
          {error}
        </p>
      )}

      {!loading && !error && filteredPosts.length === 0 && (
        <p className="text-sm text-gray-500">No posts match your search.</p>
      )}

      <ul className="flex flex-col gap-4">
        {filteredPosts.map((post) => (
          <li
            key={post.id}
            className="rounded-lg border border-gray-200 bg-white/60 p-5 shadow-sm backdrop-blur dark:border-gray-800 dark:bg-gray-900/70"
          >
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              {post.title}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              By {post.author}
            </p>
            <p className="mt-3 text-sm text-gray-700 dark:text-gray-200">
              {post.body.length > 160
                ? `${post.body.slice(0, 160)}…`
                : post.body}
            </p>
            <div className="mt-4">
              <Link
                href={`/post/${post.id}`}
                className="inline-flex items-center gap-2 rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-black/80 dark:bg-white dark:text-black dark:hover:bg-white/90"
              >
                View Details
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}

