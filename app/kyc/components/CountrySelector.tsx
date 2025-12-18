import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Search, XCircle } from "lucide-react"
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

interface CountrySelectorProps {
  country: string
  onCountryChange: (country: string) => void
}

export default function CountrySelector({ country, onCountryChange }: CountrySelectorProps) {
  const [countrySearch, setCountrySearch] = useState("")
  const [showCountryDropdown, setShowCountryDropdown] = useState(false)

  // Filter countries based on search
  const filteredCountries = countries.filter((country: CountryData) =>
    country.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
    country.code.toLowerCase().includes(countrySearch.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold text-white mb-2">Select Your Country</h3>
        <p className="text-gray-300">Choose the country where your ID was issued</p>
      </div>
      <div className="space-y-4">
        <Label htmlFor="country" className="text-white">Country</Label>
        <div className="relative">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search countries..."
              value={countrySearch}
              onChange={(e) => {
                setCountrySearch(e.target.value)
                setShowCountryDropdown(true)
              }}
              onFocus={() => setShowCountryDropdown(true)}
              className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
            />
          </div>
          {showCountryDropdown && (
            <div className="absolute z-10 w-full mt-1 bg-gray-800 border border-gray-600 rounded-lg max-h-60 overflow-y-auto shadow-lg">
              <div className="sticky top-0 bg-gray-800 p-2 border-b border-gray-600 flex justify-between items-center">
                <span className="text-white text-sm font-medium">Select Country</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCountryDropdown(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <XCircle className="h-4 w-4" />
                </Button>
              </div>
              {filteredCountries.map((c: CountryData) => (
                <div
                  key={c.code}
                  onClick={() => {
                    onCountryChange(c.code)
                    setCountrySearch(c.name)
                    setShowCountryDropdown(false)
                  }}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-gray-700 cursor-pointer text-white border-b border-gray-600 last:border-b-0"
                >
                  <span className="text-lg">{c.flag}</span>
                  <span className="flex-1">{c.name}</span>
                  <span className="text-gray-400 text-sm">{c.code}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        {country && (
          <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg">
            <span className="text-2xl">{countries.find((c: CountryData) => c.code === country)?.flag}</span>
            <div>
              <p className="text-white font-medium">{countries.find((c: CountryData) => c.code === country)?.name}</p>
              <p className="text-gray-400 text-sm">{country}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
} 