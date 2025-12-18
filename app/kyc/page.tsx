"use client"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { kycAPI } from "@/lib/api"
import { 
  ArrowRight, 
  ArrowLeft,
  Loader2,
  FileCheck2
} from "lucide-react"

// Import components
import KYCStatus from "./components/KYCStatus"
import CountrySelector from "./components/CountrySelector"
import IDTypeSelector from "./components/IDTypeSelector"
import IDCapture from "./components/IDCapture"
import FaceVerification from "./components/FaceVerification"
import ReviewStep from "./components/ReviewStep"
import ProgressSteps from "./components/ProgressSteps"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000/api"

type Step = "country" | "id_type" | "id_front" | "id_back" | "face_verification" | "review" | "submitting" | "status"

export default function KYCPage() {
  const [currentStep, setCurrentStep] = useState<Step>("country")
  const [country, setCountry] = useState("")
  const [idType, setIdType] = useState("")
  const [idFrontImage, setIdFrontImage] = useState<string | null>(null)
  const [idBackImage, setIdBackImage] = useState<string | null>(null)
  const [faceImages, setFaceImages] = useState<string[]>([])
  const [status, setStatus] = useState<"not_started" | "pending" | "verified" | "failed">("not_started")
  const [loading, setLoading] = useState(false)
  const [speechEnabled, setSpeechEnabled] = useState(true)
  const [currentFaceStep, setCurrentFaceStep] = useState(0)
  const [kycData, setKycData] = useState<any>(null)
  const [checkingStatus, setCheckingStatus] = useState(true)
  const { toast } = useToast()
  const router = useRouter()
  
  const videoRef = useRef<HTMLVideoElement>(null!)
  const canvasRef = useRef<HTMLCanvasElement>(null!)
  const streamRef = useRef<MediaStream | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null!)

  const steps = [
    { id: "country", title: "Select Country", icon: "🌍" },
    { id: "id_type", title: "Choose ID Type", icon: "🆔" },
    { id: "id_front", title: "ID Front Photo", icon: "📷" },
    { id: "id_back", title: "ID Back Photo", icon: "📷" },
    { id: "face_verification", title: "Face Verification", icon: "👤" },
    { id: "review", title: "Review & Submit", icon: "✅" }
  ]

  // Check KYC status on component mount
  useEffect(() => {
    checkKYCStatus()
  }, [])

  // Auto-refresh KYC status when pending
  useEffect(() => {
    if (currentStep === 'status' && status === 'pending') {
      const interval = setInterval(() => {
        checkKYCStatus()
      }, 5000)
      return () => clearInterval(interval)
    }
  }, [currentStep, status])

  const checkKYCStatus = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setCheckingStatus(false)
        return
      }

      const response = await kycAPI.getStatus(token)
      if (response.status === 'pending' || response.status === 'verified' || response.status === 'failed') {
        setStatus(response.status)
        setKycData(response.kyc)
        setCurrentStep('status')
      } else {
        setStatus('not_started')
        setCurrentStep('country')
      }
    } catch (error) {
      console.error('Error checking KYC status:', error)
    } finally {
      setCheckingStatus(false)
    }
  }

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        streamRef.current = stream
      }
    } catch (error) {
      toast({
        title: "❌ Camera Error",
        description: "Please allow camera access to continue with face verification.",
        variant: "destructive"
      })
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, type: "front" | "back") => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        if (type === "front") {
          setIdFrontImage(result)
          toast({
            title: "✅ ID Front Uploaded",
            description: "Photo uploaded successfully. You can proceed to the next step.",
          })
        } else {
          setIdBackImage(result)
          toast({
            title: "✅ ID Back Uploaded",
            description: "Photo uploaded successfully. You can proceed to the next step.",
          })
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const handleNext = () => {
    if (currentStep === "country" && !country) {
      toast({
        title: "❌ Country Required",
        description: "Please select your country to continue.",
        variant: "destructive"
      })
      return
    }
    
    if (currentStep === "id_type" && !idType) {
      toast({
        title: "❌ ID Type Required",
        description: "Please select your ID type to continue.",
        variant: "destructive"
      })
      return
    }

    if (currentStep === "id_front" && !idFrontImage) {
      toast({
        title: "❌ ID Front Photo Required",
        description: "Please capture or upload a clear photo of your ID front.",
        variant: "destructive"
      })
      return
    }

    if (currentStep === "id_back" && (idType === "national_id" || idType === "driver_license") && !idBackImage) {
      toast({
        title: "❌ ID Back Photo Required",
        description: "Please capture or upload a clear photo of your ID back.",
        variant: "destructive"
      })
      return
    }

    if (currentStep === "face_verification" && faceImages.length < 5) {
      toast({
        title: "❌ Face Verification Incomplete",
        description: "Please complete all face verification steps.",
        variant: "destructive"
      })
      return
    }

    const stepOrder: Step[] = ["country", "id_type", "id_front", "id_back", "face_verification", "review"]
    const currentIndex = stepOrder.indexOf(currentStep)
    if (currentIndex < stepOrder.length - 1) {
      setCurrentStep(stepOrder[currentIndex + 1])
    }
  }

  const handleBack = () => {
    const stepOrder: Step[] = ["country", "id_type", "id_front", "id_back", "face_verification", "review"]
    const currentIndex = stepOrder.indexOf(currentStep)
    if (currentIndex > 0) {
      setCurrentStep(stepOrder[currentIndex - 1])
    }
  }

  const handleFaceCapture = () => {
    const image = captureImage()
    if (image) {
      setFaceImages(prev => [...prev, image])
      toast({
        title: "✅ Face Position Captured",
        description: `Face position captured.`,
      })
      
      if (currentFaceStep < 4) {
        setCurrentFaceStep(currentFaceStep + 1)
      } else {
        toast({
          title: "✅ Face Verification Complete",
          description: "All face positions captured successfully.",
        })
      }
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

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        throw new Error('No authentication token found')
      }

      const formData = new FormData()
      formData.append('country', country)
      formData.append('idType', idType)
      formData.append('idFront', dataURLtoFile(idFrontImage!, 'id_front.jpg'))
      if (idBackImage) {
        formData.append('idBack', dataURLtoFile(idBackImage, 'id_back.jpg'))
      }
      faceImages.forEach((image, index) => {
        formData.append('faceImages', dataURLtoFile(image, `face_${index}.jpg`))
      })

      const result = await kycAPI.submit(formData, token)

      // Immediately set to pending and status page
      setStatus('pending')
      setCurrentStep('status')
      setKycData(result.kyc || null)
      toast({
        title: '⏳ KYC Application Submitted',
        description: "Your application has been submitted and is being processed. You'll be notified of the result soon.",
      })
      // Optionally, you can poll or let checkKYCStatus run on interval if you want auto-refresh
    } catch (error: any) {
      setStatus('failed')
      toast({
        title: '❌ Submission Error',
        description: error.message || 'An error occurred during submission. Please try again.',
        variant: 'destructive',
      })
      setCurrentStep('review')
    } finally {
      setLoading(false)
    }
  }

  const dataURLtoFile = (dataurl: string, filename: string): File => {
    const arr = dataurl.split(',')
    const mime = arr[0].match(/:(.*?);/)![1]
    const bstr = atob(arr[1])
    let n = bstr.length
    const u8arr = new Uint8Array(n)
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n)
    }
    return new File([u8arr], filename, { type: mime })
  }

  const handleNewApplication = () => {
    setCurrentStep("country")
    setStatus("not_started")
    setKycData(null)
    setCountry("")
    setIdType("")
    setIdFrontImage(null)
    setIdBackImage(null)
    setFaceImages([])
    setCurrentFaceStep(0)
  }

  const renderStepContent = () => {
    // Show loading while checking status
    if (checkingStatus) {
      return (
        <div className="space-y-6 text-center">
          <Loader2 className="animate-spin text-purple-500 mx-auto h-12 w-12" />
          <h3 className="text-xl font-semibold text-white">Checking KYC Status</h3>
          <p className="text-gray-300">Please wait while we check your verification status...</p>
        </div>
      )
    }

    // Always show status page if not_started is false
    if (currentStep === 'status' || status === 'pending' || status === 'verified' || status === 'failed') {
      return (
        <KYCStatus 
          status={status} 
          kycData={kycData} 
          onNewApplication={handleNewApplication}
        />
      )
    }

    switch (currentStep) {
      case "country":
        return (
          <CountrySelector 
            country={country}
            onCountryChange={setCountry}
          />
        )

      case "id_type":
        return (
          <IDTypeSelector 
            idType={idType}
            onIdTypeChange={setIdType}
          />
        )

      case "id_front":
        return (
          <IDCapture
            type="front"
            image={idFrontImage}
            onImageCapture={setIdFrontImage}
            onFileUpload={(e) => handleFileUpload(e, "front")}
            videoRef={videoRef}
            canvasRef={canvasRef}
            streamRef={streamRef}
            fileInputRef={fileInputRef}
            onStartCamera={startCamera}
            onCapture={() => {
              const image = captureImage()
              if (image) {
                setIdFrontImage(image)
                toast({
                  title: "✅ ID Front Captured",
                  description: "Photo captured successfully. You can proceed to the next step.",
                })
              }
            }}
          />
        )

      case "id_back":
        return (
          <IDCapture
            type="back"
            image={idBackImage}
            onImageCapture={setIdBackImage}
            onFileUpload={(e) => handleFileUpload(e, "back")}
            videoRef={videoRef}
            canvasRef={canvasRef}
            streamRef={streamRef}
            fileInputRef={fileInputRef}
            onStartCamera={startCamera}
            onCapture={() => {
              const image = captureImage()
              if (image) {
                setIdBackImage(image)
                toast({
                  title: "✅ ID Back Captured",
                  description: "Photo captured successfully. You can proceed to the next step.",
                })
              }
            }}
          />
        )

      case "face_verification":
        return (
          <FaceVerification
            currentFaceStep={currentFaceStep}
            faceImages={faceImages}
            speechEnabled={speechEnabled}
            setSpeechEnabled={setSpeechEnabled}
            videoRef={videoRef}
            canvasRef={canvasRef}
            streamRef={streamRef}
            onStartCamera={startCamera}
            onFaceCapture={handleFaceCapture}
          />
        )

      case "review":
        return (
          <ReviewStep
            country={country}
            idType={idType}
            idFrontImage={idFrontImage}
            idBackImage={idBackImage}
            faceImages={faceImages}
          />
        )

      case "submitting":
        return (
          <div className="space-y-6 text-center">
            <Loader2 className="animate-spin text-purple-500 mx-auto h-12 w-12" />
            <h3 className="text-xl font-semibold text-white">Processing Verification</h3>
            <p className="text-gray-300">Please wait while we verify your identity...</p>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 flex flex-col items-center justify-start p-4 overflow-y-auto">
      <div className="w-full max-w-4xl">
        <div className="flex justify-between items-center mb-6 px-2">
          <Button 
            variant="outline" 
            className="border-purple-500/50 text-purple-300 hover:bg-purple-500/20 hover:text-purple-200 hover:border-purple-400/70 bg-purple-500/10" 
            onClick={() => router.push("/profile")}
          >
            <ArrowLeft className="h-5 w-5 mr-2" /> Back to Profile
          </Button>
        </div>

        {/* Progress Steps - Only show if not on status page */}
        {currentStep !== "status" && (
          <ProgressSteps currentStep={currentStep} steps={steps} />
        )}

        <Card className="bg-white/10 border-white/10 backdrop-blur-md shadow-xl rounded-2xl">
          <CardContent className="p-8">
            {renderStepContent()}
            
            {currentStep !== "submitting" && currentStep !== "status" && (
              <div className="flex justify-between mt-8">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentStep === "country"}
                  className="border-purple-500/50 text-purple-300 hover:bg-purple-500/20 hover:text-purple-200 hover:border-purple-400/70 bg-purple-500/10"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button
                  onClick={currentStep === "review" ? handleSubmit : handleNext}
                  disabled={loading}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
                >
                  {currentStep === "review" ? (
                    <>
                      {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileCheck2 className="mr-2 h-4 w-4" />}
                      Submit KYC
                    </>
                  ) : (
                    <>
                      Next
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 