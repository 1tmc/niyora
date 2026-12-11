export type ExtractedPage = {
  pageNumber: number;
  text: string;
};

export type ExtractedDocument = {
  text: string;
  pages: ExtractedPage[];
};

const MAX_FILE_BYTES = 20 * 1024 * 1024;
const MAX_TEXT_CHARS = 180_000;

function clampText(value: string) {
  if (value.length <= MAX_TEXT_CHARS) {
    return value;
  }
  return value.slice(0, MAX_TEXT_CHARS);
}

export function validateIncomingFile(file: File) {
  if (file.size === 0) {
    return "The uploaded file is empty.";
  }

  if (file.size > MAX_FILE_BYTES) {
    return "The uploaded file exceeds the 20 MB limit.";
  }

  const lower = file.name.toLowerCase();
  if (!lower.endsWith(".pdf") && !lower.endsWith(".txt")) {
    return "Only PDF and TXT files are supported.";
  }

  return null;
}

async function extractTxt(file: File): Promise<ExtractedDocument> {
  const text = clampText(await file.text());
  return {
    text,
    pages: [{ pageNumber: 1, text }],
  };
}

async function extractPdf(file: File): Promise<ExtractedDocument> {
  const buffer = await file.arrayBuffer();
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  let pdf;

  try {
    const loadingOptions: Parameters<typeof getDocument>[0] & { disableWorker?: boolean } = {
      data: new Uint8Array(buffer),
      // This parser runs server-side in Node; forcing worker usage can fail under Turbopack chunk paths.
      disableWorker: true,
      useWorkerFetch: false,
      isEvalSupported: false,
      useSystemFonts: true,
    };

    pdf = await getDocument(loadingOptions).promise;
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));

    if (process.env.NODE_ENV !== "production") {
      console.error("[document-processing] PDF parsing failed", {
        errorName: err.name,
        errorMessage: err.message,
        errorStack: err.stack,
      });
    }

    if (err.message.includes("Setting up fake worker failed") || err.message.includes("pdf.worker.mjs")) {
      throw new Error(
        "Unable to process this PDF right now due to a PDF worker loading issue. Please try again.",
      );
    }

    throw err;
  }

  const pages: ExtractedPage[] = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    if (text) {
      pages.push({ pageNumber, text });
    }
  }

  if (pages.length === 0) {
    throw new Error(
      "No readable text was extracted from this PDF. If this is a scanned document, OCR is required before AI analysis.",
    );
  }

  const joined = clampText(pages.map((page) => page.text).join("\n\n"));
  return {
    text: joined,
    pages,
  };
}

export async function extractDocumentContent(file: File): Promise<ExtractedDocument> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".txt")) {
    return extractTxt(file);
  }

  return extractPdf(file);
}
