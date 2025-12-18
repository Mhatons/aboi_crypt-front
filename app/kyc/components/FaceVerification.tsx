import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Volume2, MicOff, Camera } from "lucide-react"

interface FaceVerificationProps {
  currentFaceStep: number
  faceImages: string[]
  speechEnabled: boolean
  setSpeechEnabled: (enabled: boolean) => void
  videoRef: React.RefObject<HTMLVideoElement>
  canvasRef: React.RefObject<HTMLCanvasElement>
  streamRef: React.MutableRefObject<MediaStream | null>
  onStartCamera: () => void
  onFaceCapture: () => void
}

const faceSteps = [
  { name: "Center", instruction: "Look straight ahead at the camera" },
  { name: "Left", instruction: "Turn your head slowly to the left" },
  { name: "Right", instruction: "Turn your head slowly to the right" },
  { name: "Blink", instruction: "Blink naturally for face verification" },
  { name: "Smile", instruction: "Give a natural smile" }
]

export default function FaceVerification({
  currentFaceStep,
  faceImages,
  speechEnabled,
  setSpeechEnabled,
  videoRef,
  canvasRef,
  streamRef,
  onStartCamera,
  onFaceCapture
}: FaceVerificationProps) {

  useEffect(() => {
    if (speechEnabled && currentFaceStep < faceSteps.length) {
      const utterance = new SpeechSynthesisUtterance(faceSteps[currentFaceStep].instruction)
      utterance.rate = 0.8
      speechSynthesis.speak(utterance)
    }
  }, [currentFaceStep, speechEnabled])

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold text-white mb-2">Face Verification</h3>
        <p className="text-gray-300">Follow the instructions to complete face verification</p>
      </div>
      <div className="space-y-4">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSpeechEnabled(!speechEnabled)}
            className="text-white"
          >
            {speechEnabled ? <Volume2 className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
            {speechEnabled ? "Voice On" : "Voice Off"}
          </Button>
        </div>
        <div className="relative">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full h-64 bg-black rounded-lg"
          />
          <canvas ref={canvasRef} className="hidden" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 text-center">
              <p className="text-white font-semibold">{faceSteps[currentFaceStep].name}</p>
              <p className="text-gray-200 text-sm">{faceSteps[currentFaceStep].instruction}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={onStartCamera}
            className="flex-1 bg-blue-600 hover:bg-blue-700"
          >
            <Camera className="mr-2 h-4 w-4" />
            Start Camera
          </Button>
          <Button
            onClick={onFaceCapture}
            disabled={!streamRef.current || currentFaceStep >= faceSteps.length}
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            <Camera className="mr-2 h-4 w-4" />
            Capture
          </Button>
        </div>
        <div className="flex justify-center gap-2">
          {faceSteps.map((step, index) => (
            <div
              key={index}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${
                index < currentFaceStep
                  ? "bg-green-500 text-white"
                  : index === currentFaceStep
                  ? "bg-yellow-500 text-white"
                  : "bg-gray-500 text-gray-300"
              }`}
            >
              {index < currentFaceStep ? "✓" : index + 1}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
} 