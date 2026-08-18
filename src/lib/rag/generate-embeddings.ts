import { gemini } from "@/lib/gemini/client";

const EMBEDDING_MODEL = "gemini-embedding-001";

export async function generateEmbeddings(
  chunks: string[]
): Promise<number[][]> {
  if (chunks.length === 0) return [];

  const response = await gemini.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: chunks,
    config: {
      outputDimensionality: 768,
    },
  });

  if (!response.embeddings) {
    throw new Error("Gemini returned no embeddings");
  }

  return response.embeddings.map((item) => {
    if (!item.values) {
      throw new Error("Gemini returned an embedding with no values");
    }
    return item.values;
  });
}