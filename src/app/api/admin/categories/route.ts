import { prisma } from "@/lib/prisma";
import { NextResponse, NextRequest } from "next/server";
import type { Category } from "@/generated/prisma/client";

type RequestBody = {
  name: string;
};

// [POST] /api/admin/categories カテゴリの追加
export const POST = async (req: NextRequest) => {
  try {
    const { name }: RequestBody = await req.json();

    // バリデーション: 空文字・長すぎる名前は受け付けない
    if (typeof name !== "string" || name.trim() === "" || name.length > 32) {
      return NextResponse.json(
        { error: "カテゴリ名は1文字以上32文字以内で入力してください" },
        { status: 400 },
      );
    }

    const category: Category = await prisma.category.create({
      data: {
        name: name.trim(),
      },
    });
    return NextResponse.json(category);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "カテゴリの作成に失敗しました" },
      { status: 500 },
    );
  }
};
