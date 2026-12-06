"use server";

import { signInEmail, signUpEmail } from "@/data/auth";
import {
  type SignInFormErrors,
  type SignInFormValues,
  type SignUpFormErrors,
  type SignUpFormValues,
} from "./types";
import { signInSchema, signUpSchema } from "./validation";
import { getFormErrors } from "@/lib/zod";
import { APIError } from "better-auth/api";
import { redirect } from "next/navigation";
import { getToday } from "@/lib/today";

export async function signUp(
  _: SignUpFormErrors,
  formValues: SignUpFormValues,
): Promise<SignUpFormErrors> {
  const errors = getFormErrors(signUpSchema, formValues);
  if (errors) return errors;

  try {
    await signUpEmail(formValues);
  } catch (error) {
    if (error instanceof APIError) {
      return { api: error.message };
    }
    return { api: "Something went wrong. Please try again." };
  }

  redirect(await homePath());
}

export async function signIn(
  _: SignInFormErrors,
  formValues: SignInFormValues,
): Promise<SignInFormErrors> {
  const errors = getFormErrors(signInSchema, formValues);
  if (errors) return errors;

  try {
    await signInEmail(formValues);
  } catch (error) {
    if (error instanceof APIError) {
      return { api: error.message };
    }
    return { api: "Something went wrong. Please try again." };
  }

  redirect(await homePath());
}

// Where `/` redirects to (see `proxy.ts`). Going there directly saves a round
// trip, and the address bar ends up with the page's own URL, which its period
// controls read.
async function homePath() {
  return `/expenses/categories?month=${await getToday()}`;
}
