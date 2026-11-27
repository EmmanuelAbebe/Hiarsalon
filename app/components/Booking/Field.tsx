import React from "react";

function Field(
  props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }
) {
  const { id, label, className, ...rest } = props;

  return (
    <div className="relative">
      <input
        id={id}
        {...rest}
        placeholder=" "
        className={[
          "peer w-full border-b border-border bg-transparent px-2.5 pt-6 pb-2 text-sm text-foreground transition",
          "focus:outline-none focus:ring-0",
          className ?? "",
        ].join(" ")}
      />

      <label
        htmlFor={id}
        className={[
          "pointer-events-none absolute left-2.5 top-2 text-sm text-muted transition-all",
          "peer-placeholder-shown:top-6 peer-placeholder-shown:text-sm peer-placeholder-shown:text-muted",
          "peer-focus:top-2 peer-focus:text-xs peer-focus:text-accent",
        ].join(" ")}
      >
        {label}
      </label>
    </div>
  );
}

export default Field;
