import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  const cookieStore = await cookies();
  const saved = decodeURIComponent(cookieStore.get("auth_next")?.value ?? "/");
  const safeNext = saved.startsWith("/") && !saved.startsWith("//") ? saved : "/";
  cookieStore.delete("auth_next");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${safeNext}`);
    console.error("OAuth exchange failed:", error.message);
    return NextResponse.redirect(`${origin}/?auth_error=${encodeURIComponent(error.message)}`);
  }

  const reason = searchParams.get("error_description") ?? "no_code";
  return NextResponse.redirect(`${origin}/?auth_error=${encodeURIComponent(reason)}`);
}