import { forwardRef, useId } from "react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  /** Validation error message displayed below the input */
  error?: string;
  /** Optional hint text displayed below the input (suppressed when error is shown) */
  hint?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * Accessible text input with optional label, error, and hint.
 *
 * Accessibility:
 * - Label is associated via `htmlFor` / `id`
 * - Error message is linked via `aria-describedby`
 * - `aria-invalid` is set when an error is present
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, className = "", id: externalId, ...rest },
  ref
) {
  const generatedId = useId();
  const id = externalId ?? generatedId;
  const descriptionId = `${id}-description`;
  const hasDescription = Boolean(error ?? hint);

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          htmlFor={id}
          className="text-sm font-medium text-gray-700"
        >
          {label}
        </label>
      )}

      <input
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={hasDescription ? descriptionId : undefined}
        className={[
          "w-full rounded-lg border px-3 py-2 text-sm shadow-sm",
          "placeholder:text-gray-400",
          "focus:outline-none focus:ring-2 focus:ring-offset-0",
          error
            ? "border-red-500 focus:ring-red-500"
            : "border-gray-300 focus:ring-brand-500",
          "disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500",
          className,
        ].join(" ")}
        {...rest}
      />

      {hasDescription && (
        <p
          id={descriptionId}
          className={`text-xs ${error ? "text-red-600" : "text-gray-500"}`}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
});
