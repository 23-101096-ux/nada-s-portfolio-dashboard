import CrudPage from "../Shared/CrudPage.jsx";
import Thumb from "../Shared/Thumb.jsx";

/* the pictures of the Gallery page (table: gallery_imgs) */
export default function Gallery() {
  return (
    <CrudPage title="Gallery" subtitle="The pictures on your Gallery page." table="gallery_imgs" noun="picture"
      searchKeys={["link", "img"]}
      columns={[
        { key: "img", label: "Picture", width: 90, render: (r) => <Thumb src={r.img} size={64} /> },
        { key: "link", label: "Link", render: (r) => r.link || "—" },
        { key: "id", label: "ID", width: 60 },
      ]}
      fields={[
        { key: "img", label: "Picture", type: "image" },
        { key: "link", label: "Link when clicked", hint: "Optional: a project page or any website", full: true },
      ]} />
  );
}
