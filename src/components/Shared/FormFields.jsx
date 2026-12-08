import { TextField, TextArea, NumberField, SwitchField, ImageField, ListField, SelectField } from "./Fields.jsx";

/* draws one input from a field description:  { key, label, type, options?, hint?, rows?, readOnly?, full? }
   types: text | number | textarea | switch | image | list | select | date */
export default function FormField({ field: f, values, set }) {
  const common = { label: f.label, hint: f.hint, value: values[f.key], onChange: (v) => set(f.key, v) };
  switch (f.type) {
    case "number": return <NumberField {...common} full={f.full} />;
    case "textarea": return <TextArea {...common} rows={f.rows} readOnly={f.readOnly} />;
    case "switch": return <SwitchField {...common} />;
    case "image": return <ImageField {...common} full={f.full} />;
    case "list": return <ListField {...common} image={f.image} />;
    case "select": return <SelectField {...common} options={f.options} full={f.full} />;
    case "date": return <TextField {...common} type="date" full={f.full} />;
    default: return <TextField {...common} readOnly={f.readOnly} full={f.full} />;
  }
}
