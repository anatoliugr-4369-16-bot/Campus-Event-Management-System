import { useState } from "react";
import { Card, CardContent, CardHeader } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Badge } from "./ui/badge";
import {
  Calendar,
  Users,
  TrendingUp,
  Plus,
  Bell,
  BarChart3,
} from "lucide-react";
import { mockEvents } from "../data/mockEvents";
import { motion } from "motion/react";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

export function DashboardPage() {
  const [activeRole, setActiveRole] = useState<
    "student" | "organizer" | "admin"
  >("student");

  return (
    <div className="min-h-screen py-8 px-4 bg-muted">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-foreground mb-2">Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your events and stay updated
          </p>
        </motion.div>
        <Alert variant="default">
          <AlertTitle>Sample</AlertTitle>
          <AlertDescription>
            Lorem ipsum dolor sit amet consectetur adipisicing.
          </AlertDescription>
        </Alert>

        {/* Role Selector */}
        <Tabs
          value={activeRole}
          onValueChange={(v) => setActiveRole(v as any)}
          className="mb-6"
        >
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="student">Student</TabsTrigger>
            <TabsTrigger value="organizer">Organizer</TabsTrigger>
            <TabsTrigger value="admin">Admin</TabsTrigger>
          </TabsList>

          {/* Student Dashboard */}
          <TabsContent value="student" className="space-y-6 mt-6">
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">
                        Registered Events
                      </p>
                      <h3 className="text-foreground mt-1">5</h3>
                    </div>
                    <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center">
                      <Calendar className="text-secondary" size={24} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">Attended</p>
                      <h3 className="text-foreground mt-1">12</h3>
                    </div>
                    <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
                      <Users className="text-accent-foreground" size={24} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">
                        Notifications
                      </p>
                      <h3 className="text-foreground mt-1">3</h3>
                    </div>
                    <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center">
                      <Bell className="text-destructive" size={24} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <h3 className="text-foreground">My Upcoming Events</h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {mockEvents.slice(0, 3).map((event) => (
                    <div
                      key={event.id}
                      className="bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 rounded-lg overflow-hidden shadow-lg flex flex-col h-full"
                    >
                      <div className="relative flex-grow">
                        <img
                          src={event.image}
                          alt={event.title}
                          className="w-full h-48 object-cover rounded-t-lg"
                        />
                        <div className="absolute top-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-xs font-semibold">
                          {event.date}
                        </div>
                      </div>
                      <div className="px-4 py-3 flex flex-col flex-grow">
                        <h3 className="text-white text-lg font-semibold mb-2">
                          {event.title}
                        </h3>
                        <p className="text-gray-300 text-sm mb-4">
                          {event.description}
                        </p>
                        <Button
                          variant="default"
                          size="sm"
                          // className="mt-auto mx-4 px-6 py-2 bg-yellow border-2 border-white text-white"
                        >
                          View Details
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h3 className="text-foreground">Recent Notifications</h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 bg-secondary/10 rounded-lg">
                    <p className="text-foreground text-sm">
                      Your registration for AI Workshop has been confirmed
                    </p>
                    <p className="text-muted-foreground text-xs mt-1">
                      2 hours ago
                    </p>
                  </div>
                  <div className="p-3 bg-accent/10 rounded-lg">
                    <p className="text-foreground text-sm">
                      Reminder: Business Leadership Seminar starts tomorrow
                    </p>
                    <p className="text-muted-foreground text-xs mt-1">
                      1 day ago
                    </p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-foreground text-sm">
                      New event: Music Festival added to calendar
                    </p>
                    <p className="text-muted-foreground text-xs mt-1">
                      2 days ago
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Organizer Dashboard */}
          <TabsContent value="organizer" className="space-y-6 mt-6">
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">
                        Active Events
                      </p>
                      <h3 className="text-foreground mt-1">3</h3>
                    </div>
                    <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center">
                      <Calendar className="text-secondary" size={24} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">
                        Total Registrations
                      </p>
                      <h3 className="text-foreground mt-1">156</h3>
                    </div>
                    <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
                      <Users className="text-accent-foreground" size={24} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">
                        Avg Attendance
                      </p>
                      <h3 className="text-foreground mt-1">87%</h3>
                    </div>
                    <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center">
                      <TrendingUp className="text-green-500" size={24} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="text-foreground">Create New Event</h3>
                  <Button size="sm">
                    <Plus size={16} className="mr-2" />
                    Quick Add
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Event Title</Label>
                    <Input placeholder="Enter event title" />
                  </div>
                  <div className="space-y-2">
                    <Label>Event Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="workshop">Workshop</SelectItem>
                        <SelectItem value="seminar">Seminar</SelectItem>
                        <SelectItem value="competition">Competition</SelectItem>
                        <SelectItem value="cultural">Cultural</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Input type="date" />
                  </div>
                  <div className="space-y-2">
                    <Label>Time</Label>
                    <Input type="time" />
                  </div>
                  <div className="space-y-2">
                    <Label>Venue</Label>
                    <Input placeholder="Enter venue" />
                  </div>
                  <div className="space-y-2">
                    <Label>Capacity</Label>
                    <Input type="number" placeholder="Max attendees" />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Description</Label>
                    <Textarea placeholder="Event description" rows={3} />
                  </div>
                  <div className="md:col-span-2">
                    <Button className="w-full bg-secondary hover:bg-secondary/90">
                      Create Event
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h3 className="text-foreground">My Events</h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockEvents.slice(0, 3).map((event) => (
                    <div
                      key={event.id}
                      className="flex items-center justify-between p-4 bg-muted rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={event.image}
                          alt={event.title}
                          className="w-16 h-16 rounded object-cover"
                        />
                        <div>
                          <p className="text-foreground">{event.title}</p>
                          <div className="flex gap-2 mt-1">
                            <Badge variant="outline">
                              {event.registered}/{event.capacity} registered
                            </Badge>
                            <Badge className="bg-green-500">Active</Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          Edit
                        </Button>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Admin Dashboard */}
          <TabsContent value="admin" className="space-y-6 mt-6">
            <div className="grid md:grid-cols-4 gap-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">
                        Total Events
                      </p>
                      <h3 className="text-foreground mt-1">24</h3>
                    </div>
                    <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center">
                      <Calendar className="text-secondary" size={24} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">
                        Total Users
                      </p>
                      <h3 className="text-foreground mt-1">1,234</h3>
                    </div>
                    <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
                      <Users className="text-accent-foreground" size={24} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">
                        Pending Approval
                      </p>
                      <h3 className="text-foreground mt-1">5</h3>
                    </div>
                    <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center">
                      <Bell className="text-destructive" size={24} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">
                        This Month
                      </p>
                      <h3 className="text-foreground mt-1">+18%</h3>
                    </div>
                    <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center">
                      <TrendingUp className="text-green-500" size={24} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <h3 className="text-foreground">Events Pending Approval</h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockEvents.slice(0, 2).map((event) => (
                    <div
                      key={event.id}
                      className="flex items-center justify-between p-4 bg-muted rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={event.image}
                          alt={event.title}
                          className="w-16 h-16 rounded object-cover"
                        />
                        <div>
                          <p className="text-foreground">{event.title}</p>
                          <p className="text-muted-foreground text-sm">
                            Submitted by {event.organizer}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="bg-green-500 hover:bg-green-600"
                        >
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-destructive"
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h3 className="text-foreground">Analytics Overview</h3>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-foreground mb-3">
                      Event Categories Distribution
                    </h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Workshops</span>
                        <span className="text-foreground">35%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-secondary h-full rounded-full"
                          style={{ width: "35%" }}
                        />
                      </div>
                    </div>
                    <div className="space-y-2 mt-3">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Seminars</span>
                        <span className="text-foreground">25%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-accent h-full rounded-full"
                          style={{ width: "25%" }}
                        />
                      </div>
                    </div>
                    <div className="space-y-2 mt-3">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Others</span>
                        <span className="text-foreground">40%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-destructive h-full rounded-full"
                          style={{ width: "40%" }}
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-foreground mb-3">User Activity</h4>
                    <div className="flex items-center justify-center h-32">
                      <BarChart3 size={64} className="text-primary/20" />
                    </div>
                    <p className="text-muted-foreground text-center text-sm">
                      Detailed analytics and charts would appear here
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
