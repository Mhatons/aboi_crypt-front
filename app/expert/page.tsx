"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Search,
  Home,
  MessageCircle,
  Users,
  Bell,
  Settings,
  MoreHorizontal,
  Heart,
  MessageSquare,
  Share,
  Bookmark,
  ChevronDown,
  Verified,
} from "lucide-react"

export default function Component() {
  return (
    <div className="min-h-screen bg-[#f9fafb] w-[90%] m-auto">
      {/* Top Navigation */}
      <header className="bg-[#ffffff] border-b border-[#e5e7eb] px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-[#0a424a] rounded flex items-center justify-center">
                <span className="text-white text-sm font-bold">E</span>
              </div>
              <span className="text-[#111827] font-semibold text-lg">Experts</span>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#6b7280] w-4 h-4" />
              <Input placeholder="Search here..." className="pl-10 w-80 bg-[#f3f4f6] border-[#d0d5dd]" />
            </div>
          </div>
          <nav className="flex items-center space-x-6">
            <div className="flex items-center space-x-1 text-[#344054]">
              <Home className="w-5 h-5" />
              <span className="text-sm">Home</span>
            </div>
            <div className="flex items-center space-x-1 text-[#6b7280]">
              <MessageCircle className="w-5 h-5" />
              <span className="text-sm">Messages</span>
            </div>
            <div className="flex items-center space-x-1 text-[#6b7280]">
              <Users className="w-5 h-5" />
              <span className="text-sm">People</span>
            </div>
            <div className="flex items-center space-x-1 text-[#6b7280]">
              <Bell className="w-5 h-5" />
              <span className="text-sm">My Network</span>
              <div className="w-2 h-2 bg-[#f56630] rounded-full"></div>
            </div>
            <div className="flex items-center space-x-1 text-[#6b7280]">
              <Settings className="w-5 h-5" />
              <span className="text-sm">Settings</span>
            </div>
          </nav>
        </div>
      </header>

      <div className="max-w-7xl mx-auto flex gap-6 p-6">
        {/* Left Sidebar */}
        <div className="w-80 space-y-4">
          {/* Profile Card */}
          <Card className="bg-[#ffffff] border-[#e5e7eb]">
            <div className="h-20 bg-gradient-to-r from-[#0a424a] to-[#00626f] rounded-t-lg"></div>
            <CardContent className="p-4 -mt-8">
              <div className="flex flex-col items-center">
                <Avatar className="w-16 h-16 border-4 border-white">
                  <AvatarImage src="/placeholder.svg?height=64&width=64" />
                  <AvatarFallback>ST</AvatarFallback>
                </Avatar>
                <div className="flex items-center mt-2">
                  <h3 className="font-semibold text-[#111827]">Soda Taukesen</h3>
                  <Verified className="w-4 h-4 text-[#1671d9] ml-1" />
                </div>
                <p className="text-sm text-[#6b7280] text-center mt-1">
                  Experienced Product Designer | Transforming Ideas into Reality | UX/UI
                </p>
                <Button variant="outline" className="mt-3 text-sm bg-transparent">
                  Show profile
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Forums Section */}
          <Card className="bg-[#ffffff] border-[#e5e7eb]">
            <CardContent className="p-4">
              <h4 className="font-semibold text-[#111827] mb-3">FORUMS</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm text-[#344054]">
                  <Users className="w-4 h-4" />
                  <span>Figma Product Community</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-[#344054]">
                  <Users className="w-4 h-4" />
                  <span>User Experience Design (UX)</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-[#344054]">
                  <Users className="w-4 h-4" />
                  <span>User Experience Design (UX)</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-[#344054]">
                  <Users className="w-4 h-4" />
                  <span>User Experience Design (UX)</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-[#344054]">
                  <Users className="w-4 h-4" />
                  <span>User Experience Design (UX)</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Groups Section */}
          <Card className="bg-[#ffffff] border-[#e5e7eb]">
            <CardContent className="p-4">
              <h4 className="font-semibold text-[#111827] mb-3">Groups</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm text-[#344054]">
                  <Users className="w-4 h-4" />
                  <span>Figma Product Community</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-[#344054]">
                  <Users className="w-4 h-4" />
                  <span>User Experience Design (UX)</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-[#344054]">
                  <Users className="w-4 h-4" />
                  <span>User Experience Design (UX)</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-[#344054]">
                  <Users className="w-4 h-4" />
                  <span>User Experience Design (UX)</span>
                </div>
              </div>
              <Button variant="ghost" className="mt-2 text-sm text-[#6b7280]">
                <ChevronDown className="w-4 h-4 mr-1" />
                Show more
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="flex-1 space-y-4">
          {/* Post Composer */}
          <Card className="bg-[#ffffff] border-[#e5e7eb]">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarImage src="/placeholder.svg?height=40&width=40" />
                  <AvatarFallback>ST</AvatarFallback>
                </Avatar>
                <Input placeholder="Write a post" className="flex-1 bg-[#f3f4f6] border-[#d0d5dd]" />
              </div>
              <div className="flex items-center justify-between mt-3">
                <div className="flex space-x-4 text-sm text-[#6b7280]">
                  <span>Media</span>
                  <span>Event</span>
                  <span>Create poll</span>
                  <span>Write article</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Posts */}
          <Card className="bg-[#ffffff] border-[#e5e7eb]">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <Avatar>
                  <AvatarImage src="/placeholder.svg?height=40&width=40" />
                  <AvatarFallback>ST</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-semibold text-[#111827]">Soda Taukesen</h4>
                    <Verified className="w-4 h-4 text-[#1671d9]" />
                    <span className="text-sm text-[#6b7280]">• 2hr</span>
                  </div>
                  <p className="text-sm text-[#6b7280] mt-1">
                    Experienced Product Designer | Transforming Ideas into Reality | UX/UI
                  </p>
                  <div className="mt-3">
                    <p className="text-[#344054] mb-3">
                      Experienced that full-stack design is one of the most #ExperienceDesign/UX/UI jobs
                    </p>
                    <p className="text-[#344054] mb-3">
                      Experience design is a practice focused on human insights and creativity. Designed to create
                      meaningful and relevant experiences for users involving the design of the entire process of
                      acquiring and integrating the product, including aspects of branding, design, usability, and
                      function.
                    </p>
                    <p className="text-[#344054] mb-3">
                      Contact me for your next project or collaboration via DM or hello@sodataukesen.com
                    </p>
                    <div className="text-[#1671d9] text-sm">
                      #experiencedesign #webdesign #branddesign #innovating #productivity #uxui #design #trends
                      #inspiration #designthinking #ux #ui #graphicdesign #branding #webdevelopment #digitaldesign
                    </div>
                  </div>
                  <div className="mt-4">
                    <img
                      src="/placeholder.svg?height=300&width=500"
                      alt="Brand Guidelines"
                      className="w-full rounded-lg"
                    />
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#e5e7eb]">
                    <div className="flex items-center space-x-4 text-sm text-[#6b7280]">
                      <div className="flex items-center space-x-1">
                        <Heart className="w-4 h-4" />
                        <span>6,183</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MessageSquare className="w-4 h-4" />
                        <span>2,341</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span>10,231</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span>890</span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="sm">
                        <Share className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Bookmark className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Additional Posts */}
          <Card className="bg-[#ffffff] border-[#e5e7eb]">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <Avatar>
                  <AvatarImage src="/placeholder.svg?height=40&width=40" />
                  <AvatarFallback>DH</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-semibold text-[#111827]">Dirk Hoeksen</h4>
                    <Verified className="w-4 h-4 text-[#1671d9]" />
                    <span className="text-sm text-[#6b7280]">• 4hr</span>
                  </div>
                  <p className="text-sm text-[#6b7280] mt-1">Senior UX/UI Designer | Figma Team at Webflow Co.</p>
                  <div className="mt-3">
                    <h3 className="font-semibold text-[#111827] mb-2">2024 Industrial Design</h3>
                    <img
                      src="/placeholder.svg?height=200&width=500"
                      alt="Industrial Design"
                      className="w-full rounded-lg mb-3"
                    />
                    <p className="text-[#344054] text-sm">
                      Amet minim mollit non deserunt ullamco est sit aliqua dolor do amet sint. Velit officia consequat
                      duis enim velit mollit.
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#e5e7eb]">
                    <div className="flex items-center space-x-4 text-sm text-[#6b7280]">
                      <div className="flex items-center space-x-1">
                        <Heart className="w-4 h-4" />
                        <span>5,183</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MessageSquare className="w-4 h-4" />
                        <span>4,231</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span>10,231</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span>890</span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="sm">
                        <Share className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Bookmark className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar */}
        <div className="w-80 space-y-4">
          {/* Connect with professionals */}
          <Card className="bg-[#ffffff] border-[#e5e7eb]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-[#111827]">Connect with more professionals</h4>
                <Button variant="ghost" size="sm" className="text-[#6b7280]">
                  See all
                </Button>
              </div>
              <div className="space-y-3">
                {[
                  { name: "Soda Taukesen", role: "Senior UX/UI Designer", verified: true },
                  { name: "Martin Persson", role: "Product Designer", verified: false },
                  { name: "Jane Rosalinda", role: "Senior Product Designer", verified: false },
                  { name: "Clara Bacchus", role: "UX Designer", verified: false },
                  { name: "Ivan Gromov", role: "Product Designer", verified: false },
                  { name: "Olivia Calderon", role: "Senior UX Designer", verified: false },
                  { name: "Soda Taukesen", role: "Senior UX/UI Designer", verified: true },
                  { name: "Wilson Bergson", role: "Product Designer", verified: false },
                ].map((person, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src="/placeholder.svg?height=40&width=40" />
                        <AvatarFallback>
                          {person.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center space-x-1">
                          <h5 className="font-medium text-[#111827] text-sm">{person.name}</h5>
                          {person.verified && <Verified className="w-3 h-3 text-[#1671d9]" />}
                        </div>
                        <p className="text-xs text-[#6b7280]">{person.role}</p>
                      </div>
                    </div>
                    <Button size="sm" className="bg-[#0a424a] hover:bg-[#00626f] text-white">
                      Connect
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Groups you might be interested in */}
          <Card className="bg-[#ffffff] border-[#e5e7eb]">
            <CardContent className="p-4">
              <h4 className="font-semibold text-[#111827] mb-4">Groups you might be interested in</h4>
              <div className="space-y-4">
                <div className="text-center">
                  <div className="w-16 h-16 bg-[#f3f4f6] rounded-full mx-auto mb-2 flex items-center justify-center">
                    <div className="w-8 h-8 bg-gradient-to-br from-[#f56630] to-[#d42620] rounded-full"></div>
                  </div>
                  <h5 className="font-medium text-[#111827]">User Design (UD)</h5>
                  <p className="text-xs text-[#6b7280]">11,234 members</p>
                  <Button variant="outline" size="sm" className="mt-2 bg-transparent">
                    View Group Info
                  </Button>
                  <Button size="sm" className="mt-1 w-full bg-[#0a424a] hover:bg-[#00626f] text-white">
                    Join
                  </Button>
                </div>

                <div className="text-center">
                  <img
                    src="/placeholder.svg?height=80&width=120"
                    alt="Africa Import Export"
                    className="w-full h-20 object-cover rounded-lg mb-2"
                  />
                  <h5 className="font-medium text-[#111827]">Africa Import Export</h5>
                  <p className="text-xs text-[#6b7280]">1,234 members</p>
                  <Button variant="outline" size="sm" className="mt-2 bg-transparent">
                    View Group Info
                  </Button>
                  <Button size="sm" className="mt-1 w-full bg-[#0a424a] hover:bg-[#00626f] text-white">
                    Join
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
