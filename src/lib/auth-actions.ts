"use server";
// Compatibility shim — canonical implementation moved to @/modules/identity/server/auth-actions.
import {
  signInAction as _signInAction,
  signUpAction as _signUpAction,
  signOutAction as _signOutAction,
} from "@/modules/identity/server/auth-actions";

export interface AuthActionResult {
  ok: boolean;
  error?: string;
}

export async function signInAction(email: string, password: string): Promise<AuthActionResult> {
  return _signInAction(email, password);
}

export async function signUpAction(input: unknown, recaptchaToken?: string | null): Promise<AuthActionResult> {
  return _signUpAction(input, recaptchaToken);
}

export async function signOutAction(): Promise<void> {
  return _signOutAction();
}
