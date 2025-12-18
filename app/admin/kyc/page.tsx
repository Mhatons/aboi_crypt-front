"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { kycAPI } from "@/lib/api"
import { 
  Search, 
  Filter, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Trash2, 
  Loader2,
  User,
  Calendar,
  FileText,
  AlertCircle,
  ShieldCheck,
  Clock,
  Ban
} from "lucide-react"

interface KYCApplication {
  _id: string
  userId: {
    _id: string
    firstName: string
    lastName: string
    email: string
  }
  country: string
  idType: string
  status: 'pending' | 'verified' | 'failed'
  submittedAt: string
  verifiedAt?: string
  rejectedAt?: string
  rejectionReason?: string
  adminNotes?: string
  verificationScore?: number
}

interface KYCStats {
  total: number
  pending: number
  verified: number
  failed: number
  approvalRate: string
}

const idTypes = [
  { value: "national_id", label: "National ID Card" },
  { value: "passport", label: "Passport" },
  { value: "driver_license", label: "Driver's License" },
  { value: "residence_permit", label: "Residence Permit" },
  { value: "military_id", label: "Military ID" },
]

export default function AdminKYCPage() {
  const [applications, setApplications] = useState<KYCApplication[]>([])
  const [stats, setStats] = useState<KYCStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedApplication, setSelectedApplication] = useState<KYCApplication | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [showApproveDialog, setShowApproveDialog] = useState(false)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [adminNotes, setAdminNotes] = useState("")
  const [rejectionReason, setRejectionReason] = useState("")
  const [processing, setProcessing] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const { toast } = useToast()

  useEffect(() => {
    loadKYCData()
  }, [currentPage, statusFilter])

  const loadKYCData = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        toast({
          title: "Authentication Error",
          description: "Please log in to access admin features.",
          variant: "destructive"
        })
        return
      }

      // Load KYC applications
      const applicationsResponse = await kycAPI.getAll(token, {
        status: statusFilter === 'all' ? undefined : statusFilter,
        page: currentPage,
        limit: 10
      })

      if (applicationsResponse.kycList) {
        setApplications(applicationsResponse.kycList)
        setTotalPages(applicationsResponse.pagination.pages)
      }

      // Load KYC stats
      const statsResponse = await kycAPI.getStats(token)
      if (statsResponse) {
        setStats(statsResponse)
      }
    } catch (error) {
      console.error('Error loading KYC data:', error)
      toast({
        title: "Error",
        description: "Failed to load KYC data.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async () => {
    if (!selectedApplication) return

    setProcessing(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('No authentication token')

      const result = await kycAPI.approve(selectedApplication._id, token, adminNotes)
      
      if (result.message) {
        toast({
          title: "✅ Application Approved",
          description: "KYC application has been approved successfully.",
        })
        setShowApproveDialog(false)
        setAdminNotes("")
        loadKYCData()
      } else {
        throw new Error(result.message || 'Approval failed')
      }
    } catch (error: any) {
      toast({
        title: "❌ Approval Error",
        description: error.message || "Failed to approve application.",
        variant: "destructive"
      })
    } finally {
      setProcessing(false)
    }
  }

  const handleReject = async () => {
    if (!selectedApplication || !rejectionReason) return

    setProcessing(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('No authentication token')

      const result = await kycAPI.reject(selectedApplication._id, token, rejectionReason, adminNotes)
      
      if (result.message) {
        toast({
          title: "✅ Application Rejected",
          description: "KYC application has been rejected successfully.",
        })
        setShowRejectDialog(false)
        setRejectionReason("")
        setAdminNotes("")
        loadKYCData()
      } else {
        throw new Error(result.message || 'Rejection failed')
      }
    } catch (error: any) {
      toast({
        title: "❌ Rejection Error",
        description: error.message || "Failed to reject application.",
        variant: "destructive"
      })
    } finally {
      setProcessing(false)
    }
  }

  const handleDelete = async (applicationId: string) => {
    if (!confirm('Are you sure you want to delete this KYC application? This action cannot be undone.')) {
      return
    }

    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('No authentication token')

      const result = await kycAPI.delete(applicationId, token)
      
      if (result.message) {
        toast({
          title: "✅ Application Deleted",
          description: "KYC application has been deleted successfully.",
        })
        loadKYCData()
      } else {
        throw new Error(result.message || 'Deletion failed')
      }
    } catch (error: any) {
      toast({
        title: "❌ Deletion Error",
        description: error.message || "Failed to delete application.",
        variant: "destructive"
      })
    }
  }

  const filteredApplications = applications.filter(app => {
    const matchesSearch = 
      app.userId.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.userId.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.userId.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.country.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter
    
    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-500 hover:bg-yellow-600"><Clock className="w-3 h-3 mr-1" />Pending</Badge>
      case 'verified':
        return <Badge className="bg-green-500 hover:bg-green-600"><ShieldCheck className="w-3 h-3 mr-1" />Verified</Badge>
      case 'failed':
        return <Badge className="bg-red-500 hover:bg-red-600"><Ban className="w-3 h-3 mr-1" />Rejected</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getIDTypeLabel = (idType: string) => {
    return idTypes.find(type => type.value === idType)?.label || idType
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin text-purple-500 h-8 w-8" />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white">KYC Management</h1>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card className="bg-white/10 border-white/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Applications</p>
                  <p className="text-2xl font-bold text-white">{stats.total}</p>
                </div>
                <FileText className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/10 border-white/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Pending</p>
                  <p className="text-2xl font-bold text-yellow-500">{stats.pending}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/10 border-white/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Verified</p>
                  <p className="text-2xl font-bold text-green-500">{stats.verified}</p>
                </div>
                <ShieldCheck className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/10 border-white/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Rejected</p>
                  <p className="text-2xl font-bold text-red-500">{stats.failed}</p>
                </div>
                <Ban className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/10 border-white/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Approval Rate</p>
                  <p className="text-2xl font-bold text-purple-500">{stats.approvalRate}%</p>
                </div>
                <CheckCircle className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card className="bg-white/10 border-white/20">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="search" className="text-white">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search by name, email, or country..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                />
              </div>
            </div>
            <div className="w-full md:w-48">
              <Label htmlFor="status" className="text-white">Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="failed">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Applications Table */}
      <Card className="bg-white/10 border-white/20">
        <CardHeader>
          <CardTitle className="text-white">KYC Applications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/20">
                  <th className="text-left p-3 text-white font-medium">User</th>
                  <th className="text-left p-3 text-white font-medium">Country</th>
                  <th className="text-left p-3 text-white font-medium">ID Type</th>
                  <th className="text-left p-3 text-white font-medium">Status</th>
                  <th className="text-left p-3 text-white font-medium">Submitted</th>
                  <th className="text-left p-3 text-white font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplications.map((app) => (
                  <tr key={app._id} className="border-b border-white/10 hover:bg-white/5">
                    <td className="p-3">
                      <div>
                        <p className="text-white font-medium">
                          {app.userId.firstName} {app.userId.lastName}
                        </p>
                        <p className="text-gray-400 text-sm">{app.userId.email}</p>
                      </div>
                    </td>
                    <td className="p-3 text-white">{app.country}</td>
                    <td className="p-3 text-white">{getIDTypeLabel(app.idType)}</td>
                    <td className="p-3">{getStatusBadge(app.status)}</td>
                    <td className="p-3 text-white">
                      {new Date(app.submittedAt).toLocaleDateString()}
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedApplication(app)
                            setShowDetails(true)
                          }}
                          className="border-purple-500/50 text-purple-300 hover:bg-purple-500/20 hover:text-purple-200 hover:border-purple-400/70 bg-purple-500/10"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {app.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => {
                                setSelectedApplication(app)
                                setShowApproveDialog(true)
                              }}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => {
                                setSelectedApplication(app)
                                setShowRejectDialog(true)
                              }}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(app._id)}
                          className="border-red-500/50 text-red-300 hover:bg-red-500/20 hover:text-red-200 hover:border-red-400/70 bg-red-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredApplications.length === 0 && (
            <div className="text-center py-8">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-400">No KYC applications found.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="border-purple-500/50 text-purple-300 hover:bg-purple-500/20 hover:text-purple-200 hover:border-purple-400/70 bg-purple-500/10"
          >
            Previous
          </Button>
          <span className="flex items-center px-4 text-white">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="border-purple-500/50 text-purple-300 hover:bg-purple-500/20 hover:text-purple-200 hover:border-purple-400/70 bg-purple-500/10"
          >
            Next
          </Button>
        </div>
      )}

      {/* Application Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="bg-gray-900 border-gray-700 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle>KYC Application Details</DialogTitle>
          </DialogHeader>
          {selectedApplication && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-400">User</Label>
                  <p className="text-white">
                    {selectedApplication.userId.firstName} {selectedApplication.userId.lastName}
                  </p>
                  <p className="text-gray-400 text-sm">{selectedApplication.userId.email}</p>
                </div>
                <div>
                  <Label className="text-gray-400">Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedApplication.status)}</div>
                </div>
                <div>
                  <Label className="text-gray-400">Country</Label>
                  <p className="text-white">{selectedApplication.country}</p>
                </div>
                <div>
                  <Label className="text-gray-400">ID Type</Label>
                  <p className="text-white">{getIDTypeLabel(selectedApplication.idType)}</p>
                </div>
                <div>
                  <Label className="text-gray-400">Submitted</Label>
                  <p className="text-white">
                    {new Date(selectedApplication.submittedAt).toLocaleDateString()}
                  </p>
                </div>
                {selectedApplication.verifiedAt && (
                  <div>
                    <Label className="text-gray-400">Verified</Label>
                    <p className="text-white">
                      {new Date(selectedApplication.verifiedAt).toLocaleDateString()}
                    </p>
                  </div>
                )}
                {selectedApplication.rejectedAt && (
                  <div>
                    <Label className="text-gray-400">Rejected</Label>
                    <p className="text-white">
                      {new Date(selectedApplication.rejectedAt).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
              
              {selectedApplication.rejectionReason && (
                <div>
                  <Label className="text-gray-400">Rejection Reason</Label>
                  <p className="text-red-400">{selectedApplication.rejectionReason}</p>
                </div>
              )}
              
              {selectedApplication.adminNotes && (
                <div>
                  <Label className="text-gray-400">Admin Notes</Label>
                  <p className="text-gray-300">{selectedApplication.adminNotes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Approve Dialog */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent className="bg-gray-900 border-gray-700 text-white">
          <DialogHeader>
            <DialogTitle>Approve KYC Application</DialogTitle>
            <DialogDescription>
              Are you sure you want to approve this KYC application? This will grant the user full access to the platform.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="adminNotes" className="text-white">Admin Notes (Optional)</Label>
              <Textarea
                id="adminNotes"
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add any notes about this approval..."
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleApprove}
                disabled={processing}
                className="bg-green-600 hover:bg-green-700"
              >
                {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                Approve
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowApproveDialog(false)}
                className="border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="bg-gray-900 border-gray-700 text-white">
          <DialogHeader>
            <DialogTitle>Reject KYC Application</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this KYC application. The user will be notified of the rejection.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="rejectionReason" className="text-white">Rejection Reason *</Label>
              <Textarea
                id="rejectionReason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Please provide a clear reason for rejection..."
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                required
              />
            </div>
            <div>
              <Label htmlFor="adminNotesReject" className="text-white">Admin Notes (Optional)</Label>
              <Textarea
                id="adminNotesReject"
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add any internal notes..."
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleReject}
                disabled={processing || !rejectionReason}
                className="bg-red-600 hover:bg-red-700"
              >
                {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
                Reject
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowRejectDialog(false)}
                className="border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
} 