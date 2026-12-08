import CrudPage from "../Shared/CrudPage.jsx";
import Thumb from "../Shared/Thumb.jsx";

/* the categories of the Gallery / Projects (table: categories) */
export default function Categories() {
  return (
    <CrudPage title="Categories" subtitle="The groups your work is sorted into." table="categories" noun="category"
      searchKeys={["category_name", "category_tag"]}
      columns={[
        { key: "category_img", label: "", width: 64, render: (r) => <Thumb src={r.category_img} size={48} icon /> },
        { key: "category_name", label: "Name", render: (r) => <strong>{r.category_name}</strong> },
        { key: "category_tag", label: "Tag" },
        { key: "images", label: "Pictures", render: (r) => (r.images || []).length },
      ]}
      fields={[
        { key: "category_name", label: "Name" },
        { key: "category_tag", label: "Tag", hint: "A short word shown on the website filter" },
        { key: "category_img", label: "Cover picture", type: "image" },
        { key: "images", label: "Pictures of this category", type: "list", image: true },
      ]} />
  );
}
