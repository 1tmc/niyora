export type RetrievedChunk = {
  id: string;
  text: string;
  label: string;
  score: number;
};

type Chunk = {
  id: string;
  text: string;
  label: string;
};

const DEFAULT_CHUNK_SIZE = 1400;
const DEFAULT_OVERLAP = 180;

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
}

function tokenize(text: string) {
  return normalize(text)
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length >= 3);
}

function unique<T>(values: T[]) {
  return Array.from(new Set(values));
}

function splitIntoChunks(text: string, labelPrefix: string): Chunk[] {
  const chunks: Chunk[] = [];
  let offset = 0;
  let index = 1;

  while (offset < text.length) {
    const end = Math.min(text.length, offset + DEFAULT_CHUNK_SIZE);
    const slice = text.slice(offset, end).trim();
    if (slice) {
      chunks.push({
        id: `${labelPrefix}-${index}`,
        text: slice,
        label: `${labelPrefix} ${index}`,
      });
    }

    if (end === text.length) {
      break;
    }

    offset = Math.max(end - DEFAULT_OVERLAP, offset + 1);
    index += 1;
  }

  return chunks;
}

export function buildDocumentChunks(input: {
  content: string;
  pages?: Array<{ pageNumber: number; text: string }>;
}) {
  if (input.pages && input.pages.length > 0) {
    const pageChunks = input.pages.flatMap((page) => {
      const pageText = page.text.trim();
      if (!pageText) {
        return [];
      }

      const chunks = splitIntoChunks(pageText, `page-${page.pageNumber}`);
      return chunks.map((chunk, idx) => ({
        ...chunk,
        label: idx === 0 ? `Page ${page.pageNumber}` : `Page ${page.pageNumber} (part ${idx + 1})`,
      }));
    });

    if (pageChunks.length > 0) {
      return pageChunks;
    }
  }

  return splitIntoChunks(input.content, "section").map((chunk, idx) => ({
    ...chunk,
    label: `Section ${idx + 1}`,
  }));
}

export function retrieveRelevantChunks(input: {
  content: string;
  query: string;
  pages?: Array<{ pageNumber: number; text: string }>;
  limit?: number;
}): RetrievedChunk[] {
  const chunks = buildDocumentChunks({ content: input.content, pages: input.pages });
  const queryTokens = unique(tokenize(input.query));

  if (queryTokens.length === 0) {
    return chunks.slice(0, input.limit ?? 4).map((chunk) => ({
      ...chunk,
      score: 0,
    }));
  }

  const ranked = chunks
    .map((chunk) => {
      const chunkTokens = tokenize(chunk.text);
      const tokenSet = new Set(chunkTokens);
      const matched = queryTokens.filter((token) => tokenSet.has(token)).length;

      const score = matched / Math.max(1, queryTokens.length);
      return {
        ...chunk,
        score,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, input.limit ?? 4);

  return ranked;
}
