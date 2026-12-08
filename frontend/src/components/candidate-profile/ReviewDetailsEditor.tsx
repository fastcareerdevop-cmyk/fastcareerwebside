import { useEffect, useRef, type FormEvent } from 'react';
import { Button } from '../Button';

interface EditField {
  name: string;
  label: string;
  value?: string | number;
  options?: readonly (string | { value: string; label: string })[];
  inputMode?: 'decimal';
}

interface ReviewDetailsEditorProps {
  title: string;
  sections: { label?: string; fields: EditField[] }[];
  onCancel: () => void;
  onSave: (values: Record<string, string>) => void;
}

export function ReviewDetailsEditor({ title, sections, onCancel, onSave }: ReviewDetailsEditorProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(
      Array.from(new FormData(event.currentTarget), ([name, value]) => [name, String(value).trim()])
    );
    onSave(values);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="review-editor-title"
      onCancel={onCancel}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl backdrop:bg-slate-950/60 sm:p-7"
    >
      <h2 id="review-editor-title" className="text-xl font-bold text-slate-900">{title}</h2>
      <form onSubmit={handleSubmit} className="mt-4 space-y-5">
        {sections.map(({ label, fields }) => (
          <fieldset key={label ?? title} className="grid gap-4 sm:grid-cols-2">
            {label && <legend className="mb-3 font-semibold text-slate-900">{label}</legend>}
            {fields.map(({ name, label: fieldLabel, value, options, inputMode }) => {
              const initialValue = String(value ?? '');
              const inputClass = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm';
              return (
                <label key={name} className="block text-sm font-medium text-slate-700">
                  <span className="mb-1 block">{fieldLabel}</span>
                  {options ? (
                    <select name={name} defaultValue={initialValue} className={inputClass}>
                      <option value="">Select {fieldLabel}</option>
                      {initialValue && !options.some(option => (typeof option === 'string' ? option : option.value) === initialValue) && (
                        <option value={initialValue}>{initialValue}</option>
                      )}
                      {options.map(option => typeof option === 'string'
                        ? <option key={option} value={option}>{option}</option>
                        : <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                  ) : (
                    <input name={name} defaultValue={initialValue} inputMode={inputMode} maxLength={200} className={inputClass} />
                  )}
                </label>
              );
            })}
          </fieldset>
        ))}
        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
          <Button type="submit">Save changes</Button>
        </div>
      </form>
    </dialog>
  );
}
