type Props = {
  label: string; name: string; error?: string; hint?: string; textarea?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement> & { rows?: number };

export default function Field({ label, name, error, hint, textarea, rows, ...rest }: Props) {
  const shared = {
    id: name, name, "aria-invalid": error ? true : undefined,
    "aria-describedby": error || hint ? `${name}-note` : undefined,
  } as const;
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {textarea
        ? <textarea {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} {...shared} rows={rows ?? 3} />
        : <input {...rest} {...shared} />}
      {(error || hint) && <p id={`${name}-note`} className={error ? "error" : "muted"}>{error ?? hint}</p>}
    </div>
  );
}
