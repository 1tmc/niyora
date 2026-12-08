export type DocumentType = "PDF" | "TXT";
export type DocumentStatus = "Ready" | "Processing" | "Failed";

export type DemoDocument = {
  id: string;
  fileName: string;
  type: DocumentType;
  size: string;
  sizeBytes?: number;
  addedLabel: string;
  addedAt: number;
  status: DocumentStatus;
  previewContent: string;
  content: string;
  pages?: Array<{ pageNumber: number; text: string }>;
  hasLocalFile: boolean;
  localFileUrl?: string;
};

export const demoDocuments: DemoDocument[] = [
  {
    id: "doc-1",
    fileName: "Employment Agreement.pdf",
    type: "PDF",
    size: "1.8 MB",
    addedLabel: "08 Dec 2026",
    addedAt: new Date("2026-12-08").getTime(),
    status: "Ready",
    previewContent:
      "Demo preview: Employment terms, confidentiality clauses and termination notice period sections are highlighted for review.",
    content:
      "Employment Agreement: This document sets confidentiality obligations, role responsibilities, and a termination notice period of 30 days from either party. Compensation and conditions apply as listed in the agreement.",
    hasLocalFile: false,
  },
  {
    id: "doc-2",
    fileName: "Business Proposal.pdf",
    type: "PDF",
    size: "2.4 MB",
    addedLabel: "07 Dec 2026",
    addedAt: new Date("2026-12-07").getTime(),
    status: "Processing",
    previewContent:
      "Demo preview: Proposal objectives, scope, deliverables and timeline breakdown shown in structured sections.",
    content:
      "Business Proposal: The proposal describes objectives, project scope, deliverables, and timeline milestones. Stakeholders are expected to approve each milestone before the next phase begins.",
    hasLocalFile: false,
  },
  {
    id: "doc-3",
    fileName: "Research Paper.pdf",
    type: "PDF",
    size: "3.1 MB",
    addedLabel: "05 Dec 2026",
    addedAt: new Date("2026-12-05").getTime(),
    status: "Ready",
    previewContent:
      "Demo preview: Abstract, methodology and key findings are summarized with references to source sections.",
    content:
      "Research Paper: Includes abstract, methodology, experiments, results, and conclusions. Findings indicate improvements over baseline methods based on evaluation metrics described in the results section.",
    hasLocalFile: false,
  },
  {
    id: "doc-4",
    fileName: "Company Handbook.pdf",
    type: "PDF",
    size: "4.6 MB",
    addedLabel: "03 Dec 2026",
    addedAt: new Date("2026-12-03").getTime(),
    status: "Failed",
    previewContent:
      "Demo preview: Policy chapters and compliance notes prepared for simplification.",
    content:
      "Company Handbook: Outlines workplace policies, attendance expectations, disciplinary procedures, and compliance responsibilities for employees and managers.",
    hasLocalFile: false,
  },
  {
    id: "doc-5",
    fileName: "Project Requirements.txt",
    type: "TXT",
    size: "96 KB",
    addedLabel: "01 Dec 2026",
    addedAt: new Date("2026-12-01").getTime(),
    status: "Ready",
    previewContent:
      "Demo TXT preview:\n- Build an upload workflow\n- Add document summaries\n- Support question answering\n- Track processing states\n",
    content:
      "Project requirements include implementing an upload workflow, AI summaries, document question answering, and processing state tracking.",
    hasLocalFile: false,
  },
  {
    id: "doc-6",
    fileName: "Financial Report.pdf",
    type: "PDF",
    size: "2.9 MB",
    addedLabel: "28 Nov 2026",
    addedAt: new Date("2026-11-28").getTime(),
    status: "Ready",
    previewContent:
      "Demo preview: Revenue, expenses and quarterly outlook tables are prepared for extraction and explanation.",
    content:
      "Financial Report: Summarizes revenue, expenses, and quarterly outlook. Includes line items for operating costs, net income, and forecast assumptions.",
    hasLocalFile: false,
  },
];
