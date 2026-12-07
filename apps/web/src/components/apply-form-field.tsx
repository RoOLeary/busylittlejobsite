import type { ApplicationField } from "@bljobsite/core";

const labelClass = "mb-2 block text-sm font-bold tracking-widest text-white/90 uppercase";
const inputClass =
  "w-full border-b-2 border-white/35 bg-transparent px-0 py-2.5 text-white placeholder-white/35 focus:border-red-500 focus:outline-none";

export function ApplyFormField({
  field,
  defaultValue,
}: {
  field: ApplicationField;
  defaultValue?: string;
}) {
  const id = field.name;

  if (field.type === "hidden") return null;

  if (field.type === "textarea") {
    return (
      <div>
        <label htmlFor={id} className={labelClass}>
          {field.label}
          {!field.required && <span className="font-normal text-white/45"> (optional)</span>}
        </label>
        {field.description && <p className="mb-2 text-sm text-white/55">{field.description}</p>}
        <textarea
          id={id}
          name={id}
          rows={4}
          required={field.required}
          defaultValue={defaultValue}
          className={inputClass}
        />
      </div>
    );
  }

  if (field.type === "file") {
    return (
      <div>
        <label htmlFor={id} className={labelClass}>
          {field.label}
        </label>
        {field.description && <p className="mb-2 text-sm text-white/55">{field.description}</p>}
        <input
          id={id}
          name={id}
          type="file"
          required={field.required}
          accept={field.accept}
          className="w-full text-sm text-white/80 file:mr-4 file:border-2 file:border-white/80 file:bg-white file:px-4 file:py-2 file:text-sm file:tracking-widest file:text-black file:uppercase hover:file:border-red-500 hover:file:bg-red-500 hover:file:text-white"
        />
      </div>
    );
  }

  if (field.type === "select") {
    return (
      <div>
        <label htmlFor={id} className={labelClass}>
          {field.label}
        </label>
        <select
          id={id}
          name={id}
          required={field.required}
          defaultValue={defaultValue ?? ""}
          className={`${inputClass} cursor-pointer`}
        >
          <option value="" disabled className="bg-neutral-900 text-white/60">
            Select…
          </option>
          {field.options?.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-neutral-900 text-white">
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  if (field.type === "multi_select") {
    return (
      <fieldset>
        <legend className={labelClass}>{field.label}</legend>
        <div className="mt-2 space-y-2">
          {field.options?.map((opt) => (
            <label
              key={opt.value}
              className="flex cursor-pointer items-center gap-3 text-sm text-white/90"
            >
              <input
                type="checkbox"
                name={id}
                value={opt.value}
                className="check-on-dark size-5 shrink-0 appearance-none border-2 border-white/50 bg-transparent checked:border-red-500 checked:bg-red-500"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {field.label}
      </label>
      <input
        id={id}
        name={id}
        type={field.name === "email" ? "email" : "text"}
        required={field.required}
        autoComplete={
          field.name === "email"
            ? "email"
            : field.name === "first_name"
              ? "given-name"
              : field.name === "last_name"
                ? "family-name"
                : field.name === "phone"
                  ? "tel"
                  : undefined
        }
        defaultValue={defaultValue}
        className={inputClass}
      />
    </div>
  );
}