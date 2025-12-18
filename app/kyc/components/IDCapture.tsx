import { useRef } from "react"
import { Button } from "@/components/ui/button"
import { Camera, Upload, FileImage } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface IDCaptureProps {
  type: "front" | "back"
  image: string | null
  onImageCapture: (image: string) => void
  onFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void
  videoRef: React.RefObject<HTMLVideoElement>
  canvasRef: React.RefObject<HTMLCanvasElement>
  streamRef: React.MutableRefObject<MediaStream | null>
  fileInputRef: React.RefObject<HTMLInputElement>
  onStartCamera: () => void
  onCapture: () => void
}

export default function IDCapture({
  type,
  image,
  onImageCapture,
  onFileUpload,
  videoRef,
  canvasRef,
  streamRef,
  fileInputRef,
  onStartCamera,
  onCapture
}: IDCaptureProps) {
  const { toast } = useToast()

  const handleCaptureID = () => {
    const image = captureImage()
    if (image) {
      onImageCapture(image)
      toast({
        title: `✅ ID ${type === "front" ? "Front" : "Back"} Captured`,
        description: "Photo captured successfully. You can proceed to the next step.",
      })
    }
  }

  const captureImage = (): string | null => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      const context = canvas.getContext('2d')
      
      if (context) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        context.drawImage(video, 0, 0)
        return canvas.toDataURL('image/jpeg', 0.8)
      }
    }
    return null
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold text-white mb-2">Capture ID {type === "front" ? "Front" : "Back"}</h3>
        <p className="text-gray-300">Take a photo or upload a clear image of the {type} of your ID document</p>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-4">
            <h4 className="text-white font-semibold">Option 1: Take Photo</h4>
            <div className="relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-48 bg-black rounded-lg"
              />
              <canvas ref={canvasRef} className="hidden" />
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
                onClick={handleCaptureID}
                disabled={!streamRef.current}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <Camera className="mr-2 h-4 w-4" />
                Capture
              </Button>
            </div>
          </div>
          
          <div className="space-y-4">
            <h4 className="text-white font-semibold">Option 2: Upload Photo</h4>
            <div className="border-2 border-dashed border-white/20 rounded-lg p-6 text-center">
              <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-white mb-2">Upload ID {type === "front" ? "Front" : "Back"} Photo</p>
              <p className="text-gray-400 text-sm mb-4">JPG, PNG up to 5MB</p>
              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="outline"
                className="border-purple-500/50 text-purple-300 hover:bg-purple-500/20 hover:text-purple-200 hover:border-purple-400/70 bg-purple-500/10"
              >
                <FileImage className="mr-2 h-4 w-4" />
                Choose File
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={onFileUpload}
                className="hidden"
              />
            </div>
          </div>
        </div>
        
        {image && (
          <div className="text-center">
            <img src={image} alt={`ID ${type}`} className="w-32 h-20 object-cover rounded mx-auto" />
            <p className="text-green-400 text-sm mt-2">✅ ID {type === "front" ? "Front" : "Back"} captured</p>
          </div>
        )}
      </div>
    </div>
  )
} 