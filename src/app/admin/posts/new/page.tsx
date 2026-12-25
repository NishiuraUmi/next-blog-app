"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Category } from "@/app/_types/Category";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

// /admin/posts/new : 投稿記事の新規作成フォーム
const Page: React.FC = () => {
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [coverImageURL, setCoverImageURL] = useState(
    "https://w1980.blob.core.windows.net/pg3/cover-img-red.jpg",
  );
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/categories", { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      const data = (await res.json()) as Category[];
      setCategories(data);
    } catch (error) {
      console.error(error);
      window.alert("カテゴリ一覧の取得に失敗しました。");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const toggleCategory = (categoryId: string) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId],
    );
  };

  const isValid =
    title.trim() !== "" &&
    content.trim() !== "" &&
    /^https?:\/\/.+/.test(coverImageURL.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/posts", {
        method: "POST",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          coverImageURL: coverImageURL.trim(),
          categoryIds: selectedCategoryIds,
        }),
      });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      const post = (await res.json()) as { id: string };
      router.push(`/posts/${post.id}`);
    } catch (error) {
      console.error(error);
      window.alert("投稿記事の作成に失敗しました。");
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  return (
    <main>
      <h1 className="mb-4 text-2xl font-bold">投稿記事の新規作成</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-bold" htmlFor="title">
            タイトル
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-bold" htmlFor="content">
            本文
          </label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={8}
            className="w-full rounded border border-gray-300 px-3 py-2"
          />
          <p className="mt-1 text-sm text-gray-500">
            改行したいところには &lt;br/&gt; と書いてください。
          </p>
        </div>

        <div>
          <label
            className="mb-1 block text-sm font-bold"
            htmlFor="coverImageURL"
          >
            カバー画像URL
          </label>
          <input
            id="coverImageURL"
            type="url"
            value={coverImageURL}
            onChange={(e) => setCoverImageURL(e.target.value)}
            className="w-full rounded border border-gray-300 px-3 py-2"
          />
          {/^https?:\/\/.+/.test(coverImageURL.trim()) && (
            // プレビュー用なので next/image ではなく img を使う
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverImageURL.trim()}
              alt="カバー画像プレビュー"
              className="mt-2 h-40 w-full rounded object-cover"
            />
          )}
        </div>

        <div>
          <span className="mb-1 block text-sm font-bold">カテゴリ</span>
          {categories.length === 0 ? (
            <p className="text-gray-500">カテゴリはまだありません。</p>
          ) : (
            <div className="flex flex-wrap gap-3">
              {categories.map((category) => (
                <label
                  key={category.id}
                  className="flex cursor-pointer items-center gap-1"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategoryIds.includes(category.id)}
                    onChange={() => toggleCategory(category.id)}
                  />
                  {category.name}
                </label>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={!isValid || isSubmitting}
          className={
            isValid && !isSubmitting
              ? "rounded bg-blue-600 px-4 py-2 font-bold text-white hover:bg-blue-700"
              : "cursor-not-allowed rounded bg-gray-300 px-4 py-2 font-bold text-gray-500"
          }
        >
          投稿する
        </button>
      </form>

      <p className="mt-6">
        <Link href="/admin/posts" className="text-blue-700 hover:underline">
          ← 投稿記事一覧に戻る
        </Link>
      </p>
    </main>
  );
};

export default Page;
