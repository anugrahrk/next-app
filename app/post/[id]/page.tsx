import Link from "next/link";
import { notFound } from "next/navigation";

type DummyJsonPost = {
  id: number;
  title: string;
  body: string;
  userId: number;
  tags?: string[];
  reactions?: {
    likes?: number;
    dislikes?: number;
  };
};

type PostDetail = {
  id: number;
  title: string;
  body: string;
  author: string;
  tags: string[];
  reactions: {
    likes?: number;
    dislikes?: number;
  };
};

async function fetchPost(id: string): Promise<PostDetail | null> {
  const response = await fetch(`https://dummyjson.com/posts/${id}`, {
    next: { revalidate: 300 },
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Failed to load post");
  }

  const post = (await response.json()) as DummyJsonPost;

  return {
    id: post.id,
    title: post.title,
    body: post.body,
    author: `User ${post.userId}`,
    tags: post.tags ?? [],
    reactions: post.reactions ?? {},
  };
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const IdParams=await params
  const post = await fetchPost(IdParams.id);

  if (!post) {
    return {
      title: "Post not found",
    };
  }

  return {
    title: `${post.title} | Post #${post.id}`,
    description: post.body.slice(0, 120),
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const IdParams=await params
  const post = await fetchPost(IdParams.id);

  if (!post) {
    notFound();
  }

  const reactionsText =
    post.reactions && typeof post.reactions.likes === "number"
      ? `${post.reactions.likes} likes`
      : "Reactions unavailable";
      console.log(post.id)

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-10">
      <Link
        href="/"
        className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
      >
        ← Back to posts
      </Link>

      <article className="rounded-xl border border-gray-200 bg-white/70 p-6 shadow-sm backdrop-blur dark:border-gray-800 dark:bg-gray-900/70">
        <header className="space-y-2">
          <p className="text-sm uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Post #{post.id}
          </p>
          <h1 className="text-3xl font-semibold text-gray-900 dark:text-gray-50">
            {post.title}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            By {post.author}
          </p>
        </header>

        <section className="mt-6 space-y-4 text-base leading-relaxed text-gray-800 dark:text-gray-100">
          <p>{post.body}</p>
        </section>

        {post.tags && post.tags.length > 0 && (
          <section className="mt-6 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium uppercase tracking-wide text-gray-600 dark:bg-gray-800 dark:text-gray-300"
              >
                {tag}
              </span>
            ))}
          </section>
        )}

        <footer className="mt-6 text-sm text-gray-500 dark:text-gray-400">
          {reactionsText}
        </footer>
      </article>
    </main>
  );
}

