import { getData } from "country-list"

// Type for our country data
interface CountryData {
  code: string
  name: string
  flag: string
}

// Get countries from country-list package
const countries: CountryData[] = getData().map((country: any) => ({
  code: country.code,
  name: country.name,
  flag: getCountryFlag(country.code)
}))

// Function to get country flag emoji
function getCountryFlag(countryCode: string): string {
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt(0))
  return String.fromCodePoint(...codePoints)
}

const idTypes = [
  { value: "national_id", label: "National ID Card" },
  { value: "passport", label: "Passport" },
  { value: "driver_license", label: "Driver's License" },
  { value: "residence_permit", label: "Residence Permit" },
  { value: "military_id", label: "Military ID" },
]

interface ReviewStepProps {
  country: string
  idType: string
  idFrontImage: string | null
  idBackImage: string | null
  faceImages: string[]
}

export default function ReviewStep({
  country,
  idType,
  idFrontImage,
  idBackImage,
  faceImages
}: ReviewStepProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold text-white mb-2">Review Your Information</h3>
        <p className="text-gray-300">Please review all information before submitting</p>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white/5 rounded-lg p-4">
            <h4 className="text-white font-semibold mb-2">Country</h4>
            <div className="flex items-center gap-2">
              <span className="text-lg">{countries.find((c: CountryData) => c.code === country)?.flag}</span>
              <p className="text-gray-300">{countries.find((c: CountryData) => c.code === country)?.name}</p>
            </div>
          </div>
          <div className="bg-white/5 rounded-lg p-4">
            <h4 className="text-white font-semibold mb-2">ID Type</h4>
            <p className="text-gray-300">{idTypes.find(i => i.value === idType)?.label}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white/5 rounded-lg p-4">
            <h4 className="text-white font-semibold mb-2">ID Front</h4>
            {idFrontImage && (
              <img src={idFrontImage} alt="ID Front" className="w-full h-32 object-cover rounded" />
            )}
          </div>
          {idBackImage && (
            <div className="bg-white/5 rounded-lg p-4">
              <h4 className="text-white font-semibold mb-2">ID Back</h4>
              <img src={idBackImage} alt="ID Back" className="w-full h-32 object-cover rounded" />
            </div>
          )}
        </div>
        <div className="bg-white/5 rounded-lg p-4">
          <h4 className="text-white font-semibold mb-2">Face Verification</h4>
          <div className="flex gap-2">
            {faceImages.map((image, index) => (
              <img key={index} src={image} alt={`Face ${index + 1}`} className="w-16 h-16 object-cover rounded" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
} 