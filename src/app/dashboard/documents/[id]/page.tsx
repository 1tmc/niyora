import { notFound } from "next/navigation";
import { DocumentWorkspacePage } from "@/components/dashboard/document-workspace-page";
import { createClient } from "@/lib/supabase/server";
import { toClientDocument } from "@/lib/server/document-transform";

export default async function DocumentWorkspaceRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    notFound();
  }

  const { data, error } = await supabase
    .from("documents")
    .select("id,user_id,filename,file_type,file_size,storage_path,processing_status,extracted_text,extracted_pages,created_at,updated_at")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !data) {
    notFound();
  }

  return <DocumentWorkspacePage document={toClientDocument(data)} />;
}
