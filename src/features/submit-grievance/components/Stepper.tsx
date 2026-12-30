import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

interface StepperProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
}

const STEPS = [
  { id: 1, key: "identity" },
  { id: 2, key: "details" },
  { id: 3, key: "review" },
] as const;

export function Stepper({ currentStep, onStepClick }: StepperProps) {
  const t = useTranslations("submitGrievance.stepper");
  return (
    <div className="bg-white rounded-xl p-6 border border-line-soft rounded-xl shadow-card hover:-translate-y-1 hover:shadow-lg transition-all duration-300 ">
      <nav aria-label={t("progress")}>
        <ol role="list" className="flex items-center justify-between w-full relative">
          {/* Connecting Line */}
          <div className="absolute top-[20px] left-[70px] right-[70px] h-[2px] bg-line z-0" aria-hidden="true">
            <div
              className="h-full bg-brand-green-bright transition-all duration-300"
              style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
            ></div>
          </div>

          {STEPS.map((step) => {
            const isCompleted = step.id < currentStep;
            const isCurrent = step.id === currentStep;
            const isClickable = isCompleted && Boolean(onStepClick);

            return (
              <li
                key={step.key}
                onClick={() => {
                  if (isClickable && onStepClick) {
                    onStepClick(step.id);
                  }
                }}
                className={`relative flex flex-col items-center text-center group w-[140px] z-10 ${
                  isClickable ? "cursor-pointer" : ""
                }`}
              >
                {isCompleted ? (
                  <>
                    <div className="h-[42px] w-[42px] rounded-full bg-brand-green-bright border-[5px] border-indigo-wash flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                      <Check className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-[13px] font-bold text-slate-500 group-hover:text-ink transition-colors">
                      {t("step", { number: step.id })}
                    </span>
                    <span className="text-[14px] font-medium text-slate-500 mt-0.5 group-hover:text-ink transition-colors">
                      {t(step.key)}
                    </span>
                  </>
                ) : isCurrent ? (
                  <>
                    <div className="h-[42px] w-[42px] rounded-full bg-brand-green-bright border-[5px] border-indigo-wash flex items-center justify-center mb-2 shadow-sm">
                      <span className="text-white text-md font-bold">{step.id}</span>
                    </div>
                    <span className="text-[13px] font-bold text-brand-green-bright">{t("step", { number: step.id })}</span>
                    <span className="text-[14px] font-bold text-ink-mid mt-0.5">{t(step.key)}</span>
                  </>
                ) : (
                  <>
                    <div className="h-[42px] w-[42px] rounded-full bg-line border-[5px] border-page-cool flex items-center justify-center mb-2">
                      <span className="text-muted text-sm font-semibold">{step.id}</span>
                    </div>
                    <span className="text-[13px] font-semibold text-slate-500">{t("step", { number: step.id })}</span>
                    <span className="text-[14px] font-medium text-slate-500 mt-0.5">{t(step.key)}</span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
