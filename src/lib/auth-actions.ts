"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeNext, withNext } from "@/lib/safe-next";

export async function signUp(_prevState: unknown, formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("fullName") ?? "").trim();
  const next = safeNext(formData.get("next"));

  if (!email || !password) {
    return { error: "Email and password are required." };
  }
  if (password.length < 6) {
    return { error: "Password must be at least 6 characters." };
  }

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL!;
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      // Only used when email confirmation is switched on in Supabase: the
      // link signs them in and carries on to where they were going.
      emailRedirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(next ?? "/account")}`,
    },
  });

  if (error) {
    if (error.code === "user_already_exists" || error.code === "email_exists") {
      return { error: "An account already uses that email. Sign in instead." };
    }
    if (error.code === "weak_password") {
      return { error: "Choose a longer password: at least 6 characters." };
    }
    if (error.code === "over_email_send_rate_limit" || error.status === 429) {
      return { error: "Too many sign-ups right now. Wait a minute and try again." };
    }
    return { error: error.message };
  }

  // With email confirmation off, the new account is signed in already, so a
  // buyer goes straight back to checkout. With it on, there is no session
  // until they press the link in the email.
  if (!data.session) {
    redirect(`${withNext("/login", next)}${next ? "&" : "?"}checkEmail=1`);
  }

  redirect(next ?? "/account");
}

export async function signIn(_prevState: unknown, formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.code === "email_not_confirmed") {
      return { error: "Confirm your email first: open the link we sent you, then sign in." };
    }
    if (error.status === 429) {
      return { error: "Too many attempts. Wait a minute and try again." };
    }
    return { error: "That email and password don't match an account." };
  }

  redirect(next ?? "/account");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function requestPasswordReset(_prevState: unknown, formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) {
    return { error: "Email is required." };
  }

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL!;
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
  });

  // Supabase never reveals whether an account exists for this email (by
  // design, to prevent enumeration) — always show the same response.
  return { success: true };
}

export async function updatePassword(_prevState: unknown, formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters." };
  }
  if (password !== confirmPassword) {
    return { error: "Passwords do not match." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return { error: error.message };
  }

  // Require an explicit sign-in with the new password rather than trusting
  // the recovery session that's currently active — same pattern signUp uses.
  await supabase.auth.signOut();
  redirect("/login?passwordReset=1");
}
