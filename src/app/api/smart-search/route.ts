import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const { query } = await req.json().catch(() => ({}));
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || typeof query !== "string" || !query.trim() || query.length > 60)
    return NextResponse.json({ ids: [] });

  const supabase = await createClient();
  const { data: products } = await supabase
    .from("products")
    .select("id, name_ar, name_en")
    .eq("is_active", true);

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-haiku-5-5",
      max_tokens: 1000,
      system:
        "You match a shopper's search (may be misspelled, Arabic, English or Franco-Arabic) to products. Reply only with a JSON array of up to 5 matching product ids, or [] if none match.",
      messages: [{ role: "user", content: `Products: ${JSON.stringify(products)}\nSearch: ${query}` }],
    }),
  });
  if (!res.ok) return NextResponse.json({ ids: [] });

  const body = await res.json();
  const text: string = body.content?.find((c: { type: string }) => c.type === "text")?.text ?? "";
  try {
    const ids = JSON.parse(text.match(/\[[\s\S]*?\]/)?.[0] ?? "[]");
    return NextResponse.json({ ids: ids.map(Number) });
  } catch {
    return NextResponse.json({ ids: [] });
  }
}