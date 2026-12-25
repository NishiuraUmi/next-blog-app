"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Category } from "@/app/_types/Category";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

// /admin/categories/new : カテゴリの新規作成フォーム + 既存カテゴリ一覧
const Page: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newCategoryName, setNewCategoryName] = useState("");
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

  // バリデーション: 1〜32文字、既存カテゴリと重複しないこと
  const trimmedName = newCategoryName.trim();
  const isDuplicate = categories.some((c) => c.name === trimmedName);
  const isValid =
    trimmedName.length >= 1 && trimmedName.length <= 32 && !isDuplicate;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: trimmedName }),
      });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      setNewCategoryName("");
      setIsLoading(true);
      await fetchCategories(); // カテゴリの一覧を再取得
    } catch (error) {
      console.error(error);
      window.alert("カテゴリの作成に失敗しました。");
    } finally {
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
      <h1 className="mb-4 text-2xl font-bold">カテゴリの新規作成</h1>

      <form onSubmit={handleSubmit} className="mb-8">
        <label className="mb-1 block text-sm font-bold" htmlFor="name">
          カテゴリ名
        </label>
        <div className="flex gap-2">
          <input
            id="name"
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="例: カテゴリ5"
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
            カテゴリを作成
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

      <h2 className="mb-2 text-lg font-bold">既存のカテゴリ</h2>
      {categories.length === 0 ? (
        <p className="text-gray-500">カテゴリはまだありません。</p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {categories.map((category) => (
            <li key={category.id} className="py-2">
              <Link
                href={`/admin/categories/${category.id}`}
                className="text-blue-700 hover:underline"
              >
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-6">
        <Link href="/admin/categories" className="text-blue-700 hover:underline">
          ← カテゴリ一覧に戻る
        </Link>
      </p>
    </main>
  );
};

export default Page;
