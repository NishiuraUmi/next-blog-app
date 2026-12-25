"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { Category } from "@/app/_types/Category";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

// /admin/categories/[id] : カテゴリの編集 (名前変更・削除)
const Page: React.FC = () => {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/categories", { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      const data = (await res.json()) as Category[];
      setCategories(data);
      const current = data.find((c) => c.id === id);
      if (current) {
        setName(current.name);
      }
    } catch (error) {
      console.error(error);
      window.alert("カテゴリ一覧の取得に失敗しました。");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const current = categories.find((c) => c.id === id);
  const trimmedName = name.trim();
  const isDuplicate = categories.some(
    (c) => c.id !== id && c.name === trimmedName,
  );
  const isValid =
    trimmedName.length >= 1 && trimmedName.length <= 32 && !isDuplicate;

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "PUT",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: trimmedName }),
      });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      window.alert("カテゴリ名を変更しました。");
      setIsLoading(true);
      await fetchCategories();
    } catch (error) {
      console.error(error);
      window.alert("カテゴリの名前変更に失敗しました。");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!current) {
      return;
    }
    const ok = window.confirm(
      `カテゴリ「${current.name}」を削除しますか？\nこのカテゴリが付いた記事からも外れます。`,
    );
    if (!ok) {
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      router.push("/admin/categories");
    } catch (error) {
      console.error(error);
      window.alert("カテゴリの削除に失敗しました。");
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

  if (!current) {
    return (
      <main>
        <h1 className="mb-4 text-2xl font-bold">カテゴリの編集</h1>
        <p className="text-red-600">
          id=&apos;{id}&apos;のカテゴリは見つかりませんでした。
        </p>
        <p className="mt-6">
          <Link
            href="/admin/categories"
            className="text-blue-700 hover:underline"
          >
            ← カテゴリ一覧に戻る
          </Link>
        </p>
      </main>
    );
  }

  return (
    <main>
      <h1 className="mb-4 text-2xl font-bold">カテゴリの編集</h1>
      <p className="mb-4 text-gray-600">
        現在のカテゴリ名: <span className="font-bold">{current.name}</span>
      </p>

      <form onSubmit={handleUpdate} className="mb-8">
        <label className="mb-1 block text-sm font-bold" htmlFor="name">
          新しいカテゴリ名
        </label>
        <div className="flex gap-2">
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full max-w-sm rounded border border-gray-300 px-3 py-2"
          />
          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className={
              isValid && !isSubmitting
                ? "rounded bg-blue-600 px-4 py-2 font-bold whitespace-nowrap text-white hover:bg-blue-700"
                : "cursor-not-allowed rounded bg-gray-300 px-4 py-2 font-bold whitespace-nowrap text-gray-500"
            }
          >
            名前を変更
          </button>
        </div>
        {trimmedName !== "" && isDuplicate && (
          <p className="mt-1 text-sm text-red-600">
            同じ名前のカテゴリが既に存在します。
          </p>
        )}
        {trimmedName.length > 32 && (
          <p className="mt-1 text-sm text-red-600">
            カテゴリ名は32文字以内で入力してください。
          </p>
        )}
      </form>

      <button
        type="button"
        onClick={handleDelete}
        disabled={isSubmitting}
        className="rounded bg-red-600 px-4 py-2 font-bold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-gray-300"
      >
        このカテゴリを削除
      </button>

      <p className="mt-6">
        <Link href="/admin/categories" className="text-blue-700 hover:underline">
          ← カテゴリ一覧に戻る
        </Link>
      </p>
    </main>
  );
};

export default Page;
