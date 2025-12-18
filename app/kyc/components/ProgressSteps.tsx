import { CheckCircle } from "lucide-react"

interface ProgressStepsProps {
  currentStep: string
  steps: Array<{ id: string; title: string; icon: string }>
}

export default function ProgressSteps({ currentStep, steps }: ProgressStepsProps) {
  const currentStepIndex = steps.findIndex(step => step.id === currentStep)

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={step.id} className="flex flex-col items-center flex-1">
            <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 mb-2 ${
              currentStepIndex >= index
                ? "bg-purple-500 border-purple-500 text-white"
                : "bg-white/10 border-white/20 text-gray-400"
            }`}>
              {currentStepIndex > index ? (
                <CheckCircle className="h-5 w-5" />
              ) : (
                <span className="text-lg">{step.icon}</span>
              )}
            </div>
            <span
              className={`text-xs text-center ${
                currentStepIndex >= index ? "text-white" : "text-gray-400"
              }`}
            >
              {step.title}
            </span>
            {index < steps.length - 1 && (
              <div className={`flex-1 h-1 mx-4 ${
                currentStepIndex > index ? "bg-purple-500" : "bg-white/20"
              }`} />
            )}
          </div>
        ))}
      </div>
    </div>
  )
} 