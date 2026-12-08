import { useRef, useState } from "react";
import { uploadImage } from "./storage";
import { useToast } from "./Toast";

/*
  A button that opens the file picker and uploads the chosen pictures to Supabase.
    <UploadButton folder="gallery imgs" multiple onDone={(urls) => …}>Upload pictures</UploadButton>
*/
export default function UploadButton({ folder, multiple = false, onDone, children = "Upload", className = "btn btn--ghost" }) {
  const input = useRef(null);
  const toast = useToast();
  const [busy, setBusy] = useState(null); // null or "3 / 10"

  const pick = async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    if (!files.length) return;
    const urls = [];
    for (let i = 0; i < files.length; i++) {
      setBusy(`${i + 1} / ${files.length}`);
      try { urls.push(await uploadImage(files[i], folder)); }
      catch (err) { toast.error(`${files[i].name}: ${err.message}`); }
    }
    setBusy(null);
    if (urls.length) { toast.ok(urls.length === 1 ? "Uploaded" : `${urls.length} pictures uploaded`); await onDone(urls); }
  };

  return (
    <>
      <input ref={input} type="file" accept="image/*,.svg" multiple={multiple} hidden onChange={pick} />
      <button type="button" className={className} disabled={!!busy} onClick={() => input.current.click()}>{busy ? `Uploading ${busy}…` : children}</button>
    </>
  );
}
