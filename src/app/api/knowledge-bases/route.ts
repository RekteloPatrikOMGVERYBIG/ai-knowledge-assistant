import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type CreateKnowledgeBaseBody = {
  name?: string;
  description?: string;
};

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: knowledgeBases, error } = await supabase
    .from("knowledge_bases")
    .select("id, name, description, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Failed to fetch knowledge bases" },
      { status: 500 }
    );
  }

  return NextResponse.json({ knowledgeBases });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: CreateKnowledgeBaseBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const name = body.name?.trim();
  if (!name || name.length > 120) {
    return NextResponse.json(
      { error: "Name must be between 1 and 120 characters" },
      { status: 400 }
    );
  }

  const { data: knowledgeBase, error } = await supabase
    .from("knowledge_bases")
    .insert({
      user_id: user.id,
      name,
      description: body.description?.trim() || null,
    })
    .select("id, name, description, created_at")
    .single();

  if (error || !knowledgeBase) {
    return NextResponse.json(
      { error: "Failed to create knowledge base" },
      { status: 500 }
    );
  }

  return NextResponse.json({ knowledgeBase }, { status: 201 });
}
