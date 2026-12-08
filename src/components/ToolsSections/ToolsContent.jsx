import CrudPage from "../Shared/CrudPage.jsx";
import Thumb from "../Shared/Thumb.jsx";

/* the tools shown on the Skills page (table: tools), grouped by category */
export default function Tools() {
  return (
    <CrudPage title="Tools" subtitle="The software and skills shown on your Skills page." table="tools" noun="tool"
      orderBy="category_order" searchKeys={["name", "category"]}
      columns={[
        { key: "icon", label: "", width: 64, render: (r) => <Thumb src={r.icon} size={40} light /> },
        { key: "name", label: "Name", render: (r) => <strong>{r.name}</strong> },
        { key: "category", label: "Group" },
        { key: "category_order", label: "Group order", width: 110 },
        { key: "sort_order", label: "Order", width: 80 },
      ]}
      fields={[
        { key: "name", label: "Name" },
        { key: "icon", label: "Icon", type: "image" },
        { key: "category", label: "Group", hint: "Tools with the same group name appear together" },
        { key: "category_order", label: "Group order", type: "number", hint: "Smaller number = the group comes first" },
        { key: "sort_order", label: "Order inside the group", type: "number" },
      ]} />
  );
}
