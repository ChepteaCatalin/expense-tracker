import "server-only";

import { sql } from "@/lib/neon";
import type {
  Category,
  CategoryFormValues,
  CategoryType,
} from "@/types/category";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import { authGuard } from "@/lib/auth-utils";
import { userTag } from "@/utils/cache";
import { RuleViolationError } from "@/utils/error";

// The dashboard breakdown queries grow with the number of categories.
const MAX_CATEGORIES = 200;

interface CategoryRow {
  id: number;
  name: string;
  type: CategoryType;
  icon: string;
  stroke_color: string;
  background_color: string;
  created_at: Date;
  updated_at: Date;
}

export const createCategory = authGuard(
  (session) =>
    async (category: CategoryFormValues): Promise<Category> => {
      const result = await sql<CategoryRow>`
        INSERT INTO category (
          name,
          type,
          icon,
          stroke_color,
          background_color,
          user_id
        )
        SELECT
          ${category.name},
          ${category.type},
          ${category.icon},
          ${category.strokeColor},
          ${category.backgroundColor},
          ${session.user.id}
        WHERE (
          SELECT COUNT(*) FROM category WHERE user_id = ${session.user.id}
        ) < ${MAX_CATEGORIES}
        RETURNING *
      `;

      if (!result[0]) {
        throw new RuleViolationError(
          `You have reached the limit of ${MAX_CATEGORIES} categories`,
        );
      }

      updateTag(userTag(session.user.id)(`categories/type/${category.type}`));

      return categoryFromDb(result[0]);
    },
);

export const updateCategory = authGuard(
  (session) =>
    async (category: Category): Promise<Category> => {
      const result = await sql<CategoryRow>`
        UPDATE category 
        SET 
          name = ${category.name},
          icon = ${category.icon},
          stroke_color = ${category.strokeColor},
          background_color = ${category.backgroundColor},
          updated_at = NOW()
        WHERE id = ${category.id} AND user_id = ${session.user.id}
        RETURNING *
      `;

      const updated = result[0];
      if (!updated) throw new Error("Category not found or update failed");

      const tag = userTag(session.user.id);
      updateTag(tag(updated.type === "expense" ? "expenses" : "incomes"));
      updateTag(tag(`categories/type/${updated.type}`));
      updateTag(tag(`categories/id/${category.id}`));
      updateTag(tag("expenses/categories"));
      updateTag(tag("incomes/categories"));
      updateTag(tag(`expenses/category/${category.id}`));
      updateTag(tag(`incomes/category/${category.id}`));

      return categoryFromDb(updated);
    },
);

export const deleteCategory = authGuard(
  (session) => async (categoryId: number) => {
    const result = await sql<Pick<CategoryRow, "id" | "type">>`
      DELETE FROM category
      WHERE id = ${categoryId} AND user_id = ${session.user.id}
      RETURNING id, type
    `;

    if (!result[0]) throw new Error("Category not found or delete failed");

    const tag = userTag(session.user.id);
    updateTag(tag(result[0].type === "expense" ? "expenses" : "incomes"));
    updateTag(tag(`categories/type/${result[0].type}`));
    updateTag(tag(`categories/id/${categoryId}`));
    updateTag(tag("expenses/categories"));
    updateTag(tag("incomes/categories"));
    updateTag(tag(`expenses/category/${categoryId}`));
    updateTag(tag(`incomes/category/${categoryId}`));
  },
);

export const getAllCategoriesByType = authGuard(
  (session) =>
    async (type: CategoryType): Promise<Category[]> => {
      "use cache";
      cacheLife("max");
      cacheTag(userTag(session.user.id)(`categories/type/${type}`));

      const result = await sql<CategoryRow>`
        SELECT 
          id,
          name,
          type,
          icon,
          stroke_color,
          background_color,
          user_id,
          created_at,
          updated_at
        FROM category
        WHERE user_id = ${session.user.id} AND type = ${type}
        ORDER BY LOWER(name) ASC
      `;

      if (!result?.length) return [];
      return result.map(categoryFromDb);
    },
);

export const getCategoryById = authGuard(
  (session) =>
    async (categoryId: number): Promise<Category | undefined> => {
      "use cache";
      cacheLife("max");
      cacheTag(userTag(session.user.id)(`categories/id/${categoryId}`));

      const result = await sql<CategoryRow>`
        SELECT 
          id,
          name,
          type,
          icon,
          stroke_color,
          background_color,
          user_id,
          created_at,
          updated_at
        FROM category
        WHERE id = ${categoryId} AND user_id = ${session.user.id}
      `;

      return result[0] ? categoryFromDb(result[0]) : undefined;
    },
);

export const getCategoryNameById = authGuard(
  (session) =>
    async (categoryId: number): Promise<string | undefined> => {
      "use cache";
      cacheLife("max");
      cacheTag(userTag(session.user.id)(`categories/id/${categoryId}`));

      const result = await sql<Pick<CategoryRow, "name">>`
        SELECT name
        FROM category
        WHERE id = ${categoryId} AND user_id = ${session.user.id}
      `;

      return result[0]?.name;
    },
);

function categoryFromDb(dbResult: CategoryRow): Category {
  return {
    id: dbResult.id,
    name: dbResult.name,
    type: dbResult.type,
    icon: dbResult.icon,
    strokeColor: dbResult.stroke_color,
    backgroundColor: dbResult.background_color,
    createdAt: new Date(dbResult.created_at),
    updatedAt: new Date(dbResult.updated_at),
  };
}
