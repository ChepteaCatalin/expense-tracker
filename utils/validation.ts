import z from "zod";
import { isValid } from "date-fns";
import type {
  TransactionFormValues,
  TransactionInput,
} from "@/types/transaction";
import { parseURLDate } from "@/utils/url";

const invalidDateError = "Please enter a valid date";
// The date picker sends ISO strings. Requiring a real `yyyy-MM-dd` calendar day
// at the start rejects the other formats `Date.parse` accepts, such as years
// with more than four digits, which pages cannot display once stored.
export const validDate = z
  .custom<string | null>()
  .refine((v) => v, { message: invalidDateError })
  .pipe(
    z
      .string({ message: invalidDateError })
      .refine(
        (v) => !isNaN(Date.parse(v)) && isValid(parseURLDate(v.slice(0, 10))),
        { message: invalidDateError },
      ),
  );

export const amountValidation = z
  .custom<number | "">()
  .refine((v) => v !== "", { message: "Required field" })
  .pipe(
    z
      .number({ message: "Must be a number" })
      .gt(0, "Must be greater than zero")
      .lte(10_000_000, "You aren't so rich")
      .refine((v) => /^\d+(\.\d{1,2})?$/.test(String(v)), {
        message: "Must have at most 2 decimal places",
      }),
  );

export const transactionSchema = z.object({
  amount: amountValidation,
  categoryId: z
    .custom<number | "">()
    .refine((v) => v !== "", { message: "Category is required" })
    .pipe(
      z
        .number({ message: "Category id must be a number" })
        .int("Category id must be an integer")
        .gt(0, "Category id must be greater than zero"),
    ),
  date: validDate,
  description: z.string().max(500, "Must be at most 500 characters"),
}) satisfies z.ZodType<TransactionInput, TransactionFormValues>;
