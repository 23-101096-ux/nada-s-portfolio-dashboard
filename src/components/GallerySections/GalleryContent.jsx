import CrudPage from "../Shared/CrudPage.jsx";
import Thumb from "../Shared/Thumb.jsx";
import { useState } from "react";
import UploadButton from "../Shared/UploadButton.jsx";
import { useToast } from "../Shared/Toast.jsx";
import { uploadImage } from "../Shared/storage";

/* moves pictures that live in a folder of the website (img = "/gallery/x.png") into Supabase storage */
function MoveToStorage({ crud }) {
  const toast = useToast();
  const [busy, setBusy] = useState(null);
  const todo = crud.rows.filter((r) => r.img && r.img.startsWith("/gallery/"));
  if (!todo.length) return null;
  const run = async () => {
    let done = 0;
    for (let i = 0; i < todo.length; i++) {
      setBusy(`${i + 1} / ${todo.length}`);
      try {
        const res = await fetch(encodeURI(todo[i].img));
        if (!res.ok) throw new Error("file not found");
        const blob = await res.blob();
        const name = todo[i].img.split("/").pop();
        const url = await uploadImage(new File([blob], name, { type: blob.type }), "gallery imgs");
        await crud.update(todo[i].id, { img: url });
        done++;
      } catch (e) { toast.error(`${todo[i].img}: ${e.message}`); }
    }
    setBusy(null);
    if (done) toast.ok(`${done} pictures moved to Supabase storage`);
  };
  return <button className="btn" disabled={!!busy} onClick={run}>{busy ? `Moving ${busy}…` : `Move ${todo.length} to Supabase storage`}</button>;
}

/* the pictures of the Gallery page (table: gallery_imgs) */
export default function Gallery() {
  return (
    <CrudPage title="Gallery" subtitle="The pictures on your Gallery page." table="gallery_imgs" noun="picture"
      searchKeys={["link", "img"]}
      extraHeader={(crud) => (
        <>
        <MoveToStorage crud={crud} />
        <UploadButton multiple folder="gallery imgs" onDone={async (urls) => { for (const u of urls) await crud.create({ img: u }); }}>
          Upload pictures
        </UploadButton>
        </>
      )}
      columns={[
        { key: "img", label: "Picture", width: 90, render: (r) => <Thumb src={r.img} size={64} /> },
        { key: "img", label: "Picture link", render: (r) => r.img ? <a href={r.img} target="_blank" rel="noreferrer" style={{ color: "var(--lime)", wordBreak: "break-all" }}>{decodeURIComponent(r.img.split("/").pop())}</a> : "—" },
        { key: "link", label: "Opens when clicked", render: (r) => r.link || "—" },
        { key: "id", label: "ID", width: 60 },
      ]}
      fields={[
        { key: "img", label: "Picture", type: "image" },
        { key: "link", label: "Link when clicked", hint: "Optional: a project page or any website", full: true },
      ]} />
  );
}
