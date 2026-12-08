"use client";

import {
  demoDocuments,
  type DemoDocument,
} from "@/components/dashboard/demo-documents";

const STORAGE_KEY = "niyora-documents-v1";

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function sortByRecent(documents: DemoDocument[]) {
  return [...documents].sort((a, b) => b.addedAt - a.addedAt);
}

export function getStoredDocuments(): DemoDocument[] {
  if (!canUseStorage()) {
    return sortByRecent(demoDocuments);
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return sortByRecent(demoDocuments);
  }

  try {
    const parsed = JSON.parse(raw) as DemoDocument[];
    if (!Array.isArray(parsed)) {
      return sortByRecent(demoDocuments);
    }

    return sortByRecent(parsed);
  } catch {
    return sortByRecent(demoDocuments);
  }
}

function persistDocuments(documents: DemoDocument[]) {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sortByRecent(documents)));
}

export function upsertDocument(document: DemoDocument) {
  const current = getStoredDocuments();
  const existingIndex = current.findIndex((item) => item.id === document.id);

  if (existingIndex >= 0) {
    current[existingIndex] = document;
  } else {
    current.push(document);
  }

  persistDocuments(current);
}

export function updateDocumentName(documentId: string, fileName: string) {
  const current = getStoredDocuments();
  const next = current.map((document) =>
    document.id === documentId
      ? {
          ...document,
          fileName,
        }
      : document,
  );
  persistDocuments(next);
}

export function deleteDocument(documentId: string) {
  const current = getStoredDocuments();
  const next = current.filter((document) => document.id !== documentId);
  persistDocuments(next);
}

export function findDocumentById(documentId: string) {
  return getStoredDocuments().find((document) => document.id === documentId) ?? null;
}
