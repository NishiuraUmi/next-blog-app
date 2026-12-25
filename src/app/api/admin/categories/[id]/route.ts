import { prisma } from "@/lib/prisma";
import { NextResponse, NextRequest } from "next/server";
import type { Category } from "@/generated/prisma/client";

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

type RequestBody = {
  name: string;
};

// [PUT] /api/admin/categories/[id] カテゴリ名の変更
export const PUT = async (req: NextRequest, routeParams: RouteParams) => {
  try {
    const { id } = await routeParams.params;
    const { name }: RequestBody = await req.json();

    if (typeof name !== "string" || name.trim() === "" || name.length > 32) {
      return NextResponse.json(
        { error: "カテゴリ名は1文字以上32文字以内で入力してください" },
        { status: 400 },
      );
    }

    const category: Category = await prisma.category.update({
      where: { id },
      data: { name: name.trim() },
    });
    return NextResponse.json(category);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "カテゴリの名前変更に失敗しました" },
      { status: 500 },
    );
  }
};

// [DELETE] /api/admin/categories/[id] カテゴリの削除
export const DELETE = async (req: NextRequest, routeParams: RouteParams) => {
  try {
    const { id } = await routeParams.params;
    const category: Category = await prisma.category.delete({
      where: { id },
    });
    return NextResponse.json({ msg: `「${category.name}」を削除しました。` });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "カテゴリの削除に失敗しました" },
      { status: 500 },
    );
  }
};
