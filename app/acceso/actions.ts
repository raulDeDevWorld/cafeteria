"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function returnTo(view: string, message: string): never {
  redirect(`/acceso?vista=${view}&mensaje=${message}`);
}

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) returnTo("entrar", "faltan-datos");
  const supabase = await createSupabaseServerClient();
  if (!supabase) returnTo("entrar", "sin-configurar");
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) returnTo("entrar", "credenciales");
  redirect("/");
}

export async function signUp(formData: FormData) {
  const fullName = String(formData.get("full_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (fullName.length < 2 || fullName.length > 100 || phone.length < 6 || phone.length > 30 || !email || password.length < 8) returnTo("registro", "datos-invalidos");
  const supabase = await createSupabaseServerClient();
  if (!supabase) returnTo("registro", "sin-configurar");
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, phone }, emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/callback` },
  });
  if (error) returnTo("registro", "registro-error");
  if (data.session) redirect("/");
  returnTo("entrar", "revisa-correo");
}

export async function requestPasswordReset(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email) returnTo("recuperar", "faltan-datos");
  const supabase = await createSupabaseServerClient();
  if (!supabase) returnTo("recuperar", "sin-configurar");
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/callback?next=/acceso%3Fvista%3Dnueva`,
  });
  returnTo("entrar", "revisa-correo-reset");
}

export async function updatePassword(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) returnTo("nueva", "password-corto");
  const supabase = await createSupabaseServerClient();
  if (!supabase) returnTo("nueva", "sin-configurar");
  const { error } = await supabase.auth.updateUser({ password });
  if (error) returnTo("nueva", "sesion-expirada");
  redirect("/?actualizado=1");
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/");
}
