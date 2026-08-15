const CHARS_PER_TOKEN = 4;
const CHUNK_SIZE_TOKENS = 500;
const CHUNK_OVERLAP_TOKENS = 50;

export function chunkText(text: string): string[] {
    const chunkSizeChars = CHUNK_SIZE_TOKENS * CHARS_PER_TOKEN;
    const overlapChars = CHUNK_OVERLAP_TOKENS * CHARS_PER_TOKEN;

    const normalized = text.replace(/\s+/g, " ").trim();

    if (normalized.length <= chunkSizeChars) {
        return normalized.length > 0 ? [normalized] : [];
    }

    const chunks: string[] = [];
    let start = 0;

    while (start < normalized.length) {
        const end = Math.min(start + chunkSizeChars, normalized.length);
        let sliceEnd = end;

        if (end < normalized.length) {
            const lastSentenceEnd = normalized
                .slice(start, end)
                .search(/[.!?]\s[^.?]*$/);
            if (lastSentenceEnd > chunkSizeChars * 0.5) {
                sliceEnd = start +lastSentenceEnd + 1;
            }
        }

        chunks.push(normalized.slice(start, sliceEnd).trim());
        start = sliceEnd - overlapChars;

        if (start <= 0 || sliceEnd >= normalized.length) {
            break;
        }
    }

    return chunks.filter((c) => c.length > 0);
}