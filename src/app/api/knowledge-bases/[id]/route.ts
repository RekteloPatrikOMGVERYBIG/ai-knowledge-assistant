import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type UpdateKnowledgeBaseBody = { name?: string; description?: string };

async function getAuthenticatedClient() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return { supabase, user };
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await getAuthenticatedClient();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: UpdateKnowledgeBaseBody;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 }); }
  const name = body.name?.trim();
  if (!name || name.length > 120) return NextResponse.json({ error: "Name must be between 1 and 120 characters" }, { status: 400 });

  const { data: knowledgeBase, error } = await supabase.from("knowledge_bases").update({ name, description: body.description?.trim() || null }).eq("id", id).select("id, name, description, created_at").single();
  if (error || !knowledgeBase) return NextResponse.json({ error: "Knowledge base not found" }, { status: 404 });
  return NextResponse.json({ knowledgeBase });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await getAuthenticatedClient();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { error, count } = await supabase.from("knowledge_bases").delete({ count: "exact" }).eq("id", id);
  if (error) return NextResponse.json({ error: "Failed to delete knowledge base" }, { status: 500 });
  if (count === 0) return NextResponse.json({ error: "Knowledge base not found" }, { status: 404 });
  return NextResponse.json({ success: true });
}
