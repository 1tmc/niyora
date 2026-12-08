import { createClient } from "@/lib/supabase/server";

export async function getOwnedDocument(input: {
  userId: string;
  documentId: string;
}) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("documents")
    .select("id,user_id,filename,file_type,file_size,storage_path,processing_status,extracted_text,extracted_pages,created_at,updated_at")
    .eq("id", input.documentId)
    .eq("user_id", input.userId)
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}
