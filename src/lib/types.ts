export type AppDocument = {
  id: string;
  user_id: string;
  filename: string;
  file_type: "PDF" | "TXT";
  file_size: number;
  storage_path: string;
  processing_status: "ready" | "processing" | "failed";
  extracted_text: string | null;
  extracted_pages: Array<{ pageNumber: number; text: string }> | null;
  created_at: string;
  updated_at: string;
};

export type AppConversation = {
  id: string;
  user_id: string;
  document_id: string | null;
  title: string;
  created_at: string;
  updated_at: string;
};

export type AppMessage = {
  id: string;
  conversation_id: string;
  user_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};
