import { supabase } from "../../supabaseClient";
import { toWebp } from "./imageTools";

/*
  Upload a picture to the Supabase bucket "IMGS" and get its public link back.
  Only a signed-in admin can upload (the bucket's rules check it).
    const url = await uploadImage(file, "gallery imgs");
*/
export const BUCKET = "IMGS";

export async function uploadImage(file, folder = "uploads") {
  file = await toWebp(file); // PNG/JPG become light WebP automatically
  const clean = file.name.normalize("NFKD").replace(/[^\w.-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  const path = `${folder}/${Date.now()}-${clean}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { cacheControl: "31536000", upsert: false, contentType: file.type || undefined });
  if (error) throw error;
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
