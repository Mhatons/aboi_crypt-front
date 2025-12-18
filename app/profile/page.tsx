"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { User, Mail, Phone, MapPin, Camera, ShieldCheck, Calendar, KeyRound, ArrowLeft, Settings, FileCheck2, LogIn, ActivitySquare, Upload, Eye, EyeOff, LogOut } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000/api"

export default function ProfilePage() {
    const [profile, setProfile] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        address: "",
        userId: "",
        isVerified: false,
        joinDate: "",
        avatar: "/placeholder-user.jpg",
        profilePicture: "",
        lastLogin: "",
        kycStatus: "not_started",
        recentActivity: [] as any[]
    })
    const [isEditing, setIsEditing] = useState(false)
    const [loading, setLoading] = useState(true)
    const { toast } = useToast()
    const router = useRouter()
    const [showChangePassword, setShowChangePassword] = useState(false)
    const [showAvatarModal, setShowAvatarModal] = useState(false)
    const [passwords, setPasswords] = useState({ old: "", new: "", confirm: "" })
    const [passwordLoading, setPasswordLoading] = useState(false)
    const [avatarLoading, setAvatarLoading] = useState(false)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [showOldPassword, setShowOldPassword] = useState(false)
    const [showNewPassword, setShowNewPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    useEffect(() => {
        const fetchProfile = async () => {
            const token = localStorage.getItem("token")
            if (!token) {
                router.push("/auth/signin")
                return
            }
            try {
                const res = await fetch(`${API_BASE}/auth/profile`, {
                    headers: { Authorization: `Bearer ${token}` },
                })
                if (res.ok) {
                    const data = await res.json()
                    console.log('Profile data received:', data)
                    console.log('Profile picture URL:', data.profilePicture)
                    
                    setProfile({
                        firstName: data.firstName,
                        lastName: data.lastName,
                        email: data.email,
                        phone: data.phone,
                        address: data.address,
                        userId: data.userId,
                        isVerified: data.isVerified,
                        joinDate: data.joinDate || new Date().toLocaleDateString(),
                        avatar: data.profilePicture || "/placeholder-user.jpg",
                        profilePicture: data.profilePicture || "",
                        lastLogin: data.lastLogin || "-",
                        kycStatus: data.kycStatus || "not_started",
                        recentActivity: data.recentActivity || []
                    })
                } else {
                    router.push("/auth/signin")
                }
            } catch (err) {
                toast({ title: "Error", description: "Failed to load profile.", variant: "destructive" })
            } finally {
                setLoading(false)
            }
        }
        fetchProfile()
    }, [router, toast])

    const handleSave = async () => {
        const token = localStorage.getItem("token")
        if (!token) return
        try {
            const res = await fetch(`${API_BASE}/auth/profile`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    firstName: profile.firstName,
                    lastName: profile.lastName,
                    phone: profile.phone,
                    address: profile.address,
                }),
            })
            if (res.ok) {
                setIsEditing(false)
                toast({
                    title: "Profile Updated",
                    description: "Your profile information has been successfully updated.",
                })
                // Refresh profile data
                window.location.reload()
            } else {
                toast({
                    title: "Error",
                    description: "Failed to update profile.",
                    variant: "destructive",
                })
            }
        } catch (err) {
            toast({
                title: "Error",
                description: "Network error while updating profile.",
                variant: "destructive",
            })
        }
    }

    const handleInputChange = (field: string, value: string) => {
        setProfile((prev) => ({ ...prev, [field]: value }))
    }

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file) {
            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                toast({ title: "Error", description: "File size must be less than 5MB.", variant: "destructive" })
                return
            }
            if (!file.type.startsWith('image/')) {
                toast({ title: "Error", description: "Please select an image file.", variant: "destructive" })
                return
            }
            setSelectedFile(file)
        }
    }

    const handleAvatarUpload = async () => {
        if (!selectedFile) {
            toast({ 
                title: "❌ Error", 
                description: "Please select a file first.", 
                variant: "destructive" 
            })
            return
        }

        const token = localStorage.getItem("token")
        if (!token) {
            toast({ 
                title: "❌ Error", 
                description: "Authentication required. Please sign in again.", 
                variant: "destructive" 
            })
            return
        }

        setAvatarLoading(true)
        try {
            const formData = new FormData()
            formData.append('profilePicture', selectedFile)

            console.log('Uploading profile picture...')
            const res = await fetch(`${API_BASE}/auth/profile-picture`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            })

            console.log('Upload response status:', res.status)

            if (res.ok) {
                const data = await res.json()
                console.log('Upload success response:', data)
                
                // Update both avatar and profilePicture fields
                setProfile(prev => ({ 
                    ...prev, 
                    avatar: data.profilePicture || prev.avatar, 
                    profilePicture: data.profilePicture || prev.profilePicture 
                }))
                
                setShowAvatarModal(false)
                setSelectedFile(null)
                
                toast({
                    title: "✅ Profile Picture Updated",
                    description: "Your profile picture has been successfully uploaded and saved to the database.",
                })
            } else {
                const error = await res.json()
                console.log('Upload error response:', error)
                toast({
                    title: "❌ Upload Failed",
                    description: error.error || "Failed to upload profile picture. Please try again.",
                    variant: "destructive",
                })
            }
        } catch (err) {
            console.error('Upload network error:', err)
            toast({
                title: "❌ Network Error",
                description: "Network error while uploading profile picture. Please check your connection and try again.",
                variant: "destructive",
            })
        } finally {
            setAvatarLoading(false)
        }
    }

    const handleLogout = () => {
        localStorage.removeItem("token")
        localStorage.removeItem("userId")
        toast({
            title: "✅ Logged Out Successfully",
            description: "You have been logged out of your account.",
        })
        router.push("/auth/signin")
    }

    // Profile completion calculation
    const profileFields = [profile.firstName, profile.lastName, profile.email, profile.phone, profile.address]
    const completion = Math.round((profileFields.filter(Boolean).length / profileFields.length) * 100)

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center text-white">Loading profile...</div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 flex flex-col items-center justify-start p-4 relative">
            {/* Top Navigation Bar */}
            <div className="w-full max-w-2xl flex justify-between items-center mb-6 px-2">
                <Button 
                    className="bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white/30 backdrop-blur-sm transition-all duration-200 flex gap-2" 
                    onClick={() => router.push("/dashboard")}
                > 
                    <ArrowLeft className="h-5 w-5" /> Dashboard 
                </Button>
                <div className="flex gap-2">
                    <Button 
                        className="bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white/30 backdrop-blur-sm transition-all duration-200 flex gap-2" 
                        onClick={() => router.push("/settings")}
                    > 
                        <Settings className="h-5 w-5" /> Settings 
                    </Button>
                    <Button 
                        className="bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white/30 backdrop-blur-sm transition-all duration-200 flex gap-2" 
                        onClick={() => router.push("/kyc")}
                    > 
                        <FileCheck2 className="h-5 w-5" /> KYC 
                    </Button>
                    <Button 
                        className="bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 hover:border-red-500/50 backdrop-blur-sm transition-all duration-200 flex gap-2" 
                        onClick={handleLogout}
                    > 
                        <LogOut className="h-5 w-5" /> Logout 
                    </Button>
                </div>
            </div>
            <Card className="w-full max-w-2xl bg-white/10 border-white/10 backdrop-blur-md shadow-xl rounded-2xl">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-white">User Profile</CardTitle>
                            <CardDescription className="text-gray-300">View and edit your personal information</CardDescription>
                        </div>
                        {/* KYC Status Badge */}
                        <Badge className={`text-xs px-3 py-1 rounded-full ${profile.kycStatus === "verified" ? "bg-green-500/20 text-green-400 border-green-500/30" : profile.kycStatus === "pending" ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" : profile.kycStatus === "failed" ? "bg-red-500/20 text-red-400 border-red-500/30" : "bg-gray-500/20 text-gray-400 border-gray-500/30"}`}>{profile.kycStatus === "verified" ? "KYC Verified" : profile.kycStatus === "pending" ? "KYC Pending" : profile.kycStatus === "failed" ? "KYC Failed" : "KYC Not Started"}</Badge>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Profile Completion Meter */}
                    <div className="mb-2">
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-xs text-gray-300">Profile Completion</span>
                            <span className="text-xs text-white font-semibold">{completion}%</span>
                        </div>
                        <Progress value={completion} className="h-2 bg-white/10" />
                    </div>
                    <div className="flex items-center space-x-6">
                        <div className="relative group">
                            <Avatar className="h-20 w-20 ring-4 ring-purple-500/30">
                                <AvatarImage 
                                    src={profile.avatar} 
                                    alt="Profile" 
                                    onError={(e) => {
                                        console.log('Avatar image failed to load:', profile.avatar)
                                        e.currentTarget.src = "/placeholder-user.jpg"
                                    }}
                                />
                                <AvatarFallback className="bg-purple-500 text-white text-xl">
                                    {profile.firstName[0]}
                                    {profile.lastName[0]}
                                </AvatarFallback>
                            </Avatar>
                            <Button
                                size="sm"
                                className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-purple-500 hover:bg-purple-600 shadow-lg"
                                onClick={() => setShowAvatarModal(true)}
                                title="Change avatar"
                            >
                                <Camera className="h-4 w-4" />
                            </Button>
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                                {profile.firstName} {profile.lastName}
                                {profile.isVerified && (
                                    <span title="Verified">
                                        <ShieldCheck className="h-5 w-5 text-green-400" />
                                    </span>
                                )}
                            </h3>
                            <p className="text-gray-400 flex items-center gap-2"><Mail className="h-4 w-4" />{profile.email}</p>
                            <div className="flex items-center space-x-2 mt-2">
                                <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">ID: {profile.userId}</Badge>
                                <span className="flex items-center gap-1 text-gray-400 text-xs"><Calendar className="h-4 w-4" />Joined: {profile.joinDate}</span>
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                                <LogIn className="h-4 w-4" /> Last Login: {profile.lastLogin}
                            </div>
                        </div>
                    </div>
                    <Separator className="bg-white/10" />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="firstName" className="text-white">
                                    First Name
                                </Label>
                                <div className="relative">
                                    <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                    <Input
                                        id="firstName"
                                        value={profile.firstName}
                                        onChange={(e) => handleInputChange("firstName", e.target.value)}
                                        disabled={!isEditing}
                                        className="pl-10 bg-white/10 border-white/20 text-white disabled:opacity-60"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="lastName" className="text-white">
                                    Last Name
                                </Label>
                                <Input
                                    id="lastName"
                                    value={profile.lastName}
                                    onChange={(e) => handleInputChange("lastName", e.target.value)}
                                    disabled={!isEditing}
                                    className="bg-white/10 border-white/20 text-white disabled:opacity-60"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-white">
                                    Email
                                </Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                    <Input
                                        id="email"
                                        type="email"
                                        value={profile.email}
                                        disabled
                                        className="pl-10 bg-white/10 border-white/20 text-white disabled:opacity-60"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="phone" className="text-white">
                                    Phone Number
                                </Label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                    <Input
                                        id="phone"
                                        value={profile.phone}
                                        onChange={(e) => handleInputChange("phone", e.target.value)}
                                        disabled={!isEditing}
                                        className="pl-10 bg-white/10 border-white/20 text-white disabled:opacity-60"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="address" className="text-white">
                                    Address
                                </Label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                    <Input
                                        id="address"
                                        value={profile.address}
                                        onChange={(e) => handleInputChange("address", e.target.value)}
                                        disabled={!isEditing}
                                        className="pl-10 bg-white/10 border-white/20 text-white disabled:opacity-60"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="userId" className="text-white">
                                    User ID
                                </Label>
                                <Input
                                    id="userId"
                                    value={profile.userId}
                                    disabled
                                    className="bg-white/5 border-white/10 text-gray-400"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end space-x-4">
                        {isEditing ? (
                            <>
                                <Button
                                    className="bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white/30 backdrop-blur-sm transition-all duration-200"
                                    onClick={() => setIsEditing(false)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleSave}
                                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                                >
                                    Save Changes
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button
                                    onClick={() => setIsEditing(true)}
                                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                                >
                                    Edit Profile
                                </Button>
                                <Button
                                    className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 border border-blue-500/30 hover:border-blue-500/50 backdrop-blur-sm transition-all duration-200 flex gap-2"
                                    onClick={() => setShowChangePassword(true)}
                                >
                                    <KeyRound className="h-4 w-4" /> Change Password
                                </Button>
                            </>
                        )}
                    </div>

                    <Separator className="bg-white/10 my-6" />

                    {/* Recent Activity Section */}
                    <div>
                        <h4 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                            <ActivitySquare className="h-5 w-5 text-purple-400" /> Recent Activity
                        </h4>
                        <div className="bg-white/5 rounded-lg p-4 text-gray-300 max-h-40 overflow-y-auto scrollbar-hide">
                            {profile.recentActivity.length === 0 ? (
                                <p>No recent activity yet.</p>
                            ) : (
                                <ul className="space-y-2">
                                    {profile.recentActivity.map((act, idx) => (
                                        <li key={idx} className="flex items-center gap-2 text-sm">
                                            <span className="text-purple-400">{act.type}</span>
                                            <span className="text-gray-400">{act.description}</span>
                                            <span className="ml-auto text-xs text-gray-500">{act.date}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                    {/* Security Tips */}
                    <div className="mt-6">
                        <h4 className="text-md font-semibold text-white mb-2">Security Tips</h4>
                        <ul className="list-disc pl-5 text-gray-400 text-sm space-y-1">
                            <li>Use a strong, unique password for your account.</li>
                            <li>Never share your login credentials with anyone.</li>
                            <li>Enable 2FA for extra security (coming soon).</li>
                        </ul>
                    </div>
                </CardContent>
            </Card>
            {/* Change Password Modal */}
            <Dialog open={showChangePassword} onOpenChange={setShowChangePassword}>
                <DialogContent className="bg-white/10 border-white/10 backdrop-blur-md w-[80%] max-w-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-white">Change Password</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="relative">
                            <Input
                                type={showOldPassword ? "text" : "password"}
                                placeholder="Current Password"
                                value={passwords.old}
                                onChange={e => setPasswords(p => ({ ...p, old: e.target.value }))}
                                className="pr-10 bg-white/10 border-white/20 text-white"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="absolute right-0 top-0 h-full px-3 text-gray-400 hover:text-white"
                                onClick={() => setShowOldPassword(!showOldPassword)}
                            >
                                {showOldPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                        </div>
                        <div className="relative">
                            <Input
                                type={showNewPassword ? "text" : "password"}
                                placeholder="New Password"
                                value={passwords.new}
                                onChange={e => setPasswords(p => ({ ...p, new: e.target.value }))}
                                className="pr-10 bg-white/10 border-white/20 text-white"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="absolute right-0 top-0 h-full px-3 text-gray-400 hover:text-white"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                            >
                                {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                        </div>
                        <div className="relative">
                            <Input
                                type={showConfirmPassword ? "text" : "password"}
                                placeholder="Confirm New Password"
                                value={passwords.confirm}
                                onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))}
                                className="pr-10 bg-white/10 border-white/20 text-white"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="absolute right-0 top-0 h-full px-3 text-gray-400 hover:text-white"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button className="bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white/30 backdrop-blur-sm transition-all duration-200" onClick={() => setShowChangePassword(false)}>Cancel</Button>
                        <Button
                            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                            disabled={passwordLoading}
                            onClick={async () => {
                                if (!passwords.old || !passwords.new || !passwords.confirm) {
                                    toast({ title: "❌ Error", description: "All fields are required.", variant: "destructive" })
                                    return
                                }
                                if (passwords.new !== passwords.confirm) {
                                    toast({ title: "❌ Error", description: "Passwords do not match.", variant: "destructive" })
                                    return
                                }
                                if (passwords.new.length < 6) {
                                    toast({ title: "❌ Error", description: "Password must be at least 6 characters long.", variant: "destructive" })
                                    return
                                }
                                setPasswordLoading(true)
                                const token = localStorage.getItem("token")
                                try {
                                    console.log('Sending password change request...')
                                    const res = await fetch(`${API_BASE}/auth/change-password`, {
                                        method: "POST",
                                        headers: {
                                            "Content-Type": "application/json",
                                            Authorization: `Bearer ${token}`,
                                        },
                                        body: JSON.stringify({ oldPassword: passwords.old, newPassword: passwords.new }),
                                    })
                                    console.log('Response status:', res.status)
                                    console.log('Response ok:', res.ok)
                                    
                                    if (res.ok) {
                                        const result = await res.json()
                                        console.log('Success response:', result)
                                        toast({ 
                                            title: "✅ Password Changed Successfully", 
                                            description: "Your password has been updated and an email alert has been sent to your registered email address." 
                                        })
                                        setShowChangePassword(false)
                                        setPasswords({ old: "", new: "", confirm: "" })
                                        // Refresh profile data
                                        window.location.reload()
                                    } else {
                                        try {
                                            const err = await res.json()
                                            console.log('Error response:', err)
                                            toast({ 
                                                title: "❌ Password Change Failed", 
                                                description: err.error || "Failed to change password.", 
                                                variant: "destructive" 
                                            })
                                        } catch (parseError) {
                                            console.error('Error parsing response:', parseError)
                                            toast({ 
                                                title: "❌ Password Change Failed", 
                                                description: "Failed to change password. Please try again.", 
                                                variant: "destructive" 
                                            })
                                        }
                                    }
                                } catch (error) {
                                    console.error('Network error:', error)
                                    toast({ 
                                        title: "❌ Network Error", 
                                        description: "Please check your connection and try again.", 
                                        variant: "destructive" 
                                    })
                                } finally {
                                    setPasswordLoading(false)
                                }
                            }}
                        >
                            {passwordLoading ? <span className="flex items-center"><span className="animate-spin mr-2 w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>Changing...</span> : "Change Password"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            {/* Avatar Upload Modal */}
            <Dialog open={showAvatarModal} onOpenChange={setShowAvatarModal}>
                <DialogContent className="bg-white/10 border-white/10 backdrop-blur-md w-[80%] max-w-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-white">Change Avatar</DialogTitle>
                    </DialogHeader>
                    <div className="flex flex-col items-center gap-4">
                        <Avatar className="h-24 w-24 ring-4 ring-purple-500/30">
                            <AvatarImage 
                                src={profile.avatar} 
                                alt="Profile" 
                                onError={(e) => {
                                    console.log('Avatar modal image failed to load:', profile.avatar)
                                    e.currentTarget.src = "/placeholder-user.jpg"
                                }}
                            />
                            <AvatarFallback className="bg-purple-500 text-white text-3xl">
                                {profile.firstName[0]}{profile.lastName[0]}
                            </AvatarFallback>
                        </Avatar>
                        <div className="w-full space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="avatar-upload" className="text-white text-sm">Select Image (Max 5MB)</Label>
                                <Input
                                    id="avatar-upload"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileSelect}
                                    className="bg-white/10 border-white/20 text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-500 file:text-white hover:file:bg-purple-600"
                                />
                            </div>
                            {selectedFile && (
                                <div className="text-sm text-gray-300">
                                    Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                                </div>
                            )}
                        </div>
                    </div>
                    <DialogFooter>
                        <Button 
                            className="bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white/30 backdrop-blur-sm transition-all duration-200" 
                            onClick={() => {
                                setShowAvatarModal(false)
                                setSelectedFile(null)
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                            onClick={handleAvatarUpload}
                            disabled={!selectedFile || avatarLoading}
                        >
                            {avatarLoading ? (
                                <span className="flex items-center">
                                    <span className="animate-spin mr-2 w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
                                    Uploading...
                                </span>
                            ) : (
                                <span className="flex items-center">
                                    <Upload className="mr-2 h-4 w-4" />
                                    Upload Avatar
                                </span>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
} 