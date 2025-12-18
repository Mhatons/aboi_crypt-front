import { ShieldCheck, Clock, Ban } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

interface KYCStatusProps {
  status: "not_started" | "pending" | "verified" | "failed"
  kycData: any
  onNewApplication: () => void
}

export default function KYCStatus({ status, kycData, onNewApplication }: KYCStatusProps) {
  const router = useRouter()

  const idTypes = [
    { value: "national_id", label: "National ID Card" },
    { value: "passport", label: "Passport" },
    { value: "driver_license", label: "Driver's License" },
    { value: "residence_permit", label: "Residence Permit" },
    { value: "military_id", label: "Military ID" },
  ]

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold text-white mb-2">KYC Status</h3>
        <p className="text-gray-300">Your verification application status</p>
      </div>
      
      <div className="space-y-4">
        <div className="bg-white/5 rounded-lg p-6">
          <div className="flex items-center justify-center gap-3 mb-4">
            {status === "verified" && (
              <>
                <ShieldCheck className="h-8 w-8 text-green-500" />
                <span className="text-2xl font-bold text-green-500">Verified</span>
              </>
            )}
            {status === "pending" && (
              <>
                <Clock className="h-8 w-8 text-yellow-500" />
                <span className="text-2xl font-bold text-yellow-500">Pending Review</span>
              </>
            )}
            {status === "failed" && (
              <>
                <Ban className="h-8 w-8 text-red-500" />
                <span className="text-2xl font-bold text-red-500">Rejected</span>
              </>
            )}
          </div>
          
          {kycData && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-300">Country:</span>
                <span className="text-white">{kycData.country}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">ID Type:</span>
                <span className="text-white">{idTypes.find(i => i.value === kycData.idType)?.label}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Submitted:</span>
                <span className="text-white">{new Date(kycData.submittedAt).toLocaleDateString()}</span>
              </div>
              {status === "verified" && kycData.verifiedAt && (
                <div className="flex justify-between">
                  <span className="text-gray-300">Verified:</span>
                  <span className="text-white">{new Date(kycData.verifiedAt).toLocaleDateString()}</span>
                </div>
              )}
              {status === "failed" && kycData.rejectionReason && (
                <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <p className="text-red-400 text-sm">
                    <strong>Rejection Reason:</strong> {kycData.rejectionReason}
                  </p>
                </div>
              )}
            </div>
          )}
          
          <div className="mt-6 text-center">
            {status === "failed" && (
              <Button
                onClick={onNewApplication}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
              >
                Submit New Application
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => router.push("/dashboard")}
              className="ml-3 border-purple-500/50 text-purple-300 hover:bg-purple-500/20 hover:text-purple-200 hover:border-purple-400/70 bg-purple-500/10"
            >
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
} 