type StepSegmentsProps = {
  step: number;
  steps: string[];
  maxReachableStep: number; // derived from validation
  onStepChange: (step: number) => void;
};

export function StepSegments({
  step,
  steps,
  maxReachableStep,
  onStepChange,
}: StepSegmentsProps) {
  return (
    <div className="w-full">
      <ol className="mb-3 flex items-center gap-2" aria-label="Form steps">
        {steps.map((label, i) => {
          const idx = i + 1;
          const state = idx < step ? "done" : idx === step ? "current" : "todo";

          const clickable = idx <= maxReachableStep;

          return (
            <li key={label} className="flex flex-1 items-center gap-2">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => onStepChange(idx)}
                className={[
                  "h-2 w-full rounded-full transition-all",
                  (state === "done" || state === "current") && "bg-accent",
                  state === "todo" && "bg-surface-muted",
                  clickable
                    ? "cursor-pointer"
                    : "cursor-not-allowed opacity-40",
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-current={state === "current" ? "step" : undefined}
                aria-label={`Go to step ${idx}: ${label}`}
              />
            </li>
          );
        })}
      </ol>

      <div className="flex text-xs text-muted">
        {steps.map((s, i) => {
          const idx = i + 1;
          const clickable = idx <= maxReachableStep;

          return (
            <button
              key={s}
              type="button"
              disabled={!clickable}
              onClick={() => onStepChange(idx)}
              className={[
                "truncate text-center",
                i + 1 === step && "font-medium text-foreground",
                clickable ? "cursor-pointer" : "cursor-not-allowed opacity-40",
              ]
                .filter(Boolean)
                .join(" ")}
              style={{ width: `${100 / steps.length}%` }}
            >
              {s}
            </button>
          );
        })}
      </div>
    </div>
  );
}
