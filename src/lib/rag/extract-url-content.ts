import { JSDOM } from "jsdom";
import { Readability } from "@mozilla/readability";

export class UrlExtractionError extends Error {}

export async function extractUrlContent(
  url: string
): Promise<{ title: string; content: string }> {
  let response: Response;

  try {
    response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; KnowledgeAI/1.0; +https://knowledgeai.app)",
      },
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new UrlExtractionError("Failed to fetch the page at this URL");
  }

  if (!response.ok) {
    throw new UrlExtractionError(
      `The page returned an error: ${response.status}`
    );
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html")) {
    throw new UrlExtractionError("URL does not point to an HTML page");
  }

  const html = await response.text();
  const dom = new JSDOM(html, { url });
  const reader = new Readability(dom.window.document);
  const article = reader.parse();

  if (!article || !article.textContent || article.textContent.trim().length < 50) {
    throw new UrlExtractionError(
      "Could not extract readable content from this page"
    );
  }

  return {
    title: article.title || url,
    content: article.textContent.trim(),
  };
}