import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Search, XCircle } from "lucide-react"

const idTypes = [
  { value: "national_id", label: "National ID Card" },
  { value: "passport", label: "Passport" },
  { value: "driver_license", label: "Driver's License" },
  { value: "residence_permit", label: "Residence Permit" },
  { value: "military_id", label: "Military ID" },
]

interface IDTypeSelectorProps {
  idType: string
  onIdTypeChange: (idType: string) => void
}

export default function IDTypeSelector({ idType, onIdTypeChange }: IDTypeSelectorProps) {
  const [showIdTypeDropdown, setShowIdTypeDropdown] = useState(false)

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold text-white mb-2">Choose Your ID Type</h3>
        <p className="text-gray-300">Select the type of identification document you'll be using</p>
      </div>
      <div className="space-y-4">
        <Label htmlFor="idType" className="text-white">ID Type</Label>
        <div className="relative">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search ID types..."
              value={idType ? idTypes.find(i => i.value === idType)?.label || "" : ""}
              onClick={() => setShowIdTypeDropdown(true)}
              readOnly
              className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400 cursor-pointer"
            />
          </div>
          {showIdTypeDropdown && (
            <div className="absolute z-10 w-full mt-1 bg-gray-800 border border-gray-600 rounded-lg max-h-52 overflow-y-auto shadow-lg">
              <div className="sticky top-0 bg-gray-800 p-2 border-b border-gray-600 flex justify-between items-center">
                <span className="text-white text-sm font-medium">Select ID Type</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowIdTypeDropdown(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <XCircle className="h-4 w-4" />
                </Button>
              </div>
              {idTypes.map((idTypeOption) => (
                <div
                  key={idTypeOption.value}
                  onClick={() => {
                    onIdTypeChange(idTypeOption.value)
                    setShowIdTypeDropdown(false)
                  }}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-gray-700 cursor-pointer text-white border-b border-gray-600 last:border-b-0"
                >
                  <span className="text-lg">🆔</span>
                  <span className="flex-1">{idTypeOption.label}</span>
                  <span className="text-gray-400 text-sm">{idTypeOption.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        {idType && (
          <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg">
            <span className="text-2xl">🆔</span>
            <div>
              <p className="text-white font-medium">{idTypes.find(i => i.value === idType)?.label}</p>
              <p className="text-gray-400 text-sm">{idType}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
} 