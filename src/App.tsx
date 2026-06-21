import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import { useResources, useBookings, Resource } from './hooks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LayoutDashboard, Calendar, Box, BarChart3, LogOut, Plus, MapPin, Users, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { Toaster, toast } from 'sonner';

export default function App() {
  const { user, profile, loading: authLoading, login, logout } = useAuth();
  const { resources, loading: resourcesLoading, addResource } = useResources();
  const { bookings, loading: bookingsLoading, createBooking, cancelBooking } = useBookings();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA]">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-gray-900 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F9FA] p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full text-center"
        >
          <div className="mb-8 inline-flex items-center justify-center w-20 h-20 bg-white rounded-2xl shadow-sm border border-gray-100">
            <Box className="w-10 h-10 text-gray-900" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">OptiWork</h1>
          <p className="text-gray-600 mb-8 leading-relaxed">
            The intelligent workspace resource optimization platform for modern organizations.
          </p>
          <Button 
            onClick={login}
            className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-lg font-medium transition-all shadow-lg shadow-gray-200"
          >
            Sign in with Google
          </Button>
        </motion.div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'occupied': return 'bg-rose-100 text-rose-700 border-rose-200';
      case 'reserved': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'maintenance': return 'bg-slate-100 text-slate-700 border-slate-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const handleBooking = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedResource) return;

    const formData = new FormData(e.currentTarget);
    const startTime = new Date();
    const duration = parseInt(formData.get('duration') as string);
    const endTime = new Date(startTime.getTime() + duration * 60000);

    try {
      await createBooking({
        resourceId: selectedResource.id,
        userId: user.uid,
        userName: user.displayName || 'Anonymous',
        startTime,
        endTime,
        status: 'active'
      });
      toast.success('Booking confirmed!');
      setIsBookingOpen(false);
    } catch (error) {
      toast.error('Failed to create booking');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex">
      <Toaster position="top-right" />
      
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-gray-100 flex flex-col sticky top-0 h-screen">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center text-white">
              <Box className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-gray-900">OptiWork</span>
          </div>

          <nav className="space-y-2">
            {[
              { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
              { id: 'workspace', icon: MapPin, label: 'Live Workspace' },
              { id: 'bookings', icon: Calendar, label: 'My Bookings' },
              { id: 'analytics', icon: BarChart3, label: 'Analytics' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === item.id 
                    ? 'bg-gray-900 text-white shadow-md shadow-gray-200' 
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-8 border-t border-gray-50">
          <div className="flex items-center gap-3 mb-6">
            <Avatar className="w-10 h-10 border-2 border-white shadow-sm">
              <AvatarImage src={user.photoURL || ''} />
              <AvatarFallback>{user.displayName?.[0]}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{user.displayName}</p>
              <p className="text-xs text-gray-500 truncate capitalize">{profile?.role || 'User'}</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            onClick={logout}
            className="w-full justify-start text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-12 overflow-y-auto">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
              {activeTab === 'dashboard' && 'Resource Overview'}
              {activeTab === 'workspace' && 'Live Workspace View'}
              {activeTab === 'bookings' && 'Your Reservations'}
              {activeTab === 'analytics' && 'Usage Analytics'}
            </h2>
            <p className="text-gray-500 mt-1">
              {format(new Date(), 'EEEE, MMMM do yyyy')}
            </p>
          </div>
          
          {profile?.role === 'admin' && (
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-gray-900 hover:bg-gray-800 text-white rounded-xl px-6">
                  <Plus className="w-5 h-5 mr-2" />
                  Add Resource
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px] rounded-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Resource</DialogTitle>
                  <DialogDescription>Create a new room or equipment entry.</DialogDescription>
                </DialogHeader>
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  await addResource({
                    name: formData.get('name') as string,
                    type: formData.get('type') as any,
                    status: 'available',
                    capacity: parseInt(formData.get('capacity') as string),
                    location: formData.get('location') as string,
                  });
                  toast.success('Resource added successfully');
                }} className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" name="name" placeholder="Conference Room A" required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="type">Type</Label>
                      <Select name="type" defaultValue="room">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="room">Room</SelectItem>
                          <SelectItem value="lab">Lab</SelectItem>
                          <SelectItem value="hall">Hall</SelectItem>
                          <SelectItem value="equipment">Equipment</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="capacity">Capacity</Label>
                      <Input id="capacity" name="capacity" type="number" defaultValue="1" required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input id="location" name="location" placeholder="Floor 2, Wing B" required />
                  </div>
                  <DialogFooter>
                    <Button type="submit" className="w-full bg-gray-900">Create Resource</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {resourcesLoading ? (
                  Array(6).fill(0).map((_, i) => (
                    <div key={i} className="h-64 bg-white rounded-2xl animate-pulse border border-gray-100" />
                  ))
                ) : resources.length === 0 ? (
                  <div className="col-span-full py-20 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                      <AlertCircle className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900">No resources found</h3>
                    <p className="text-gray-500">Contact an administrator to add resources.</p>
                  </div>
                ) : (
                  resources.map((resource) => (
                    <Card key={resource.id} className="group overflow-hidden border-gray-100 hover:border-gray-200 hover:shadow-xl hover:shadow-gray-200/50 transition-all duration-300 rounded-2xl bg-white">
                      <div className="h-48 bg-gray-100 relative overflow-hidden">
                        {resource.imageUrl ? (
                          <img 
                            src={resource.imageUrl} 
                            alt={resource.name} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-300">
                            <Box className="w-12 h-12" />
                          </div>
                        )}
                        <Badge className={`absolute top-4 right-4 px-3 py-1 rounded-full border ${getStatusColor(resource.status)}`}>
                          {resource.status.charAt(0).toUpperCase() + resource.status.slice(1)}
                        </Badge>
                      </div>
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-xl font-bold text-gray-900">{resource.name}</CardTitle>
                            <CardDescription className="flex items-center mt-1 text-gray-500">
                              <MapPin className="w-4 h-4 mr-1" />
                              {resource.location}
                            </CardDescription>
                          </div>
                          <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200 capitalize">
                            {resource.type}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-6 text-sm text-gray-600 mb-6">
                          <div className="flex items-center">
                            <Users className="w-4 h-4 mr-2 text-gray-400" />
                            {resource.capacity} People
                          </div>
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-2 text-gray-400" />
                            Available Now
                          </div>
                        </div>
                        <Button 
                          disabled={resource.status !== 'available'}
                          onClick={() => {
                            setSelectedResource(resource);
                            setIsBookingOpen(true);
                          }}
                          className={`w-full h-11 rounded-xl font-medium transition-all ${
                            resource.status === 'available' 
                              ? 'bg-gray-900 hover:bg-gray-800 text-white shadow-lg shadow-gray-200' 
                              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          {resource.status === 'available' ? 'Book Now' : 'Currently Unavailable'}
                        </Button>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            )}

            {activeTab === 'workspace' && (
              <Card className="border-gray-100 rounded-2xl bg-white overflow-hidden">
                <CardHeader className="bg-gray-50/50 border-b border-gray-100 p-8">
                  <CardTitle>Floor Map Visualization</CardTitle>
                  <CardDescription>Real-time occupancy status of all organizational resources.</CardDescription>
                </CardHeader>
                <CardContent className="p-12">
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {resources.map((resource) => (
                      <motion.div
                        key={resource.id}
                        whileHover={{ scale: 1.05 }}
                        className={`aspect-square rounded-2xl flex flex-col items-center justify-center p-4 border-2 transition-all cursor-pointer ${
                          resource.status === 'available' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' :
                          resource.status === 'occupied' ? 'bg-rose-50 border-rose-200 text-rose-700' :
                          resource.status === 'reserved' ? 'bg-amber-50 border-amber-200 text-amber-700' :
                          'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <Box className="w-8 h-8 mb-3 opacity-80" />
                        <span className="text-xs font-bold text-center leading-tight">{resource.name}</span>
                        <span className="text-[10px] mt-1 opacity-70 uppercase tracking-wider font-semibold">{resource.status}</span>
                      </motion.div>
                    ))}
                  </div>
                  
                  <div className="mt-12 flex flex-wrap gap-8 justify-center bg-gray-50 p-6 rounded-2xl border border-gray-100">
                    {[
                      { label: 'Available', color: 'bg-emerald-500' },
                      { label: 'Occupied', color: 'bg-rose-500' },
                      { label: 'Reserved', color: 'bg-amber-500' },
                      { label: 'Maintenance', color: 'bg-slate-500' },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${item.color}`} />
                        <span className="text-sm font-medium text-gray-600">{item.label}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === 'bookings' && (
              <div className="space-y-6">
                {bookingsLoading ? (
                  <div className="h-64 bg-white rounded-2xl animate-pulse border border-gray-100" />
                ) : bookings.filter(b => b.userId === user.uid).length === 0 ? (
                  <Card className="border-gray-100 rounded-2xl bg-white p-20 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                      <Calendar className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900">No active bookings</h3>
                    <p className="text-gray-500 mb-8">You haven't reserved any resources yet.</p>
                    <Button onClick={() => setActiveTab('dashboard')} variant="outline" className="rounded-xl">
                      Browse Resources
                    </Button>
                  </Card>
                ) : (
                  bookings.filter(b => b.userId === user.uid).map((booking) => {
                    const resource = resources.find(r => r.id === booking.resourceId);
                    return (
                      <Card key={booking.id} className="border-gray-100 rounded-2xl bg-white hover:shadow-md transition-all">
                        <CardContent className="p-6 flex items-center justify-between">
                          <div className="flex items-center gap-6">
                            <div className="w-14 h-14 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                              <Box className="w-8 h-8" />
                            </div>
                            <div>
                              <h4 className="text-lg font-bold text-gray-900">{resource?.name || 'Unknown Resource'}</h4>
                              <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                                <span className="flex items-center">
                                  <Clock className="w-4 h-4 mr-1" />
                                  {format(booking.startTime.toDate(), 'p')} - {format(booking.endTime.toDate(), 'p')}
                                </span>
                                <span className="flex items-center">
                                  <CheckCircle2 className="w-4 h-4 mr-1 text-emerald-500" />
                                  {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                                </span>
                              </div>
                            </div>
                          </div>
                          {booking.status === 'active' && (
                            <Button 
                              variant="ghost" 
                              onClick={() => cancelBooking(booking.id, booking.resourceId)}
                              className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 rounded-xl"
                            >
                              Cancel Booking
                            </Button>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Booking Dialog */}
      <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-2xl">
          <DialogHeader>
            <DialogTitle>Confirm Reservation</DialogTitle>
            <DialogDescription>
              Booking for <span className="font-semibold text-gray-900">{selectedResource?.name}</span>
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleBooking} className="space-y-6 py-6">
            <div className="space-y-3">
              <Label>Duration</Label>
              <Select name="duration" defaultValue="30">
                <SelectTrigger className="h-12 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 Minutes</SelectItem>
                  <SelectItem value="30">30 Minutes</SelectItem>
                  <SelectItem value="60">1 Hour</SelectItem>
                  <SelectItem value="120">2 Hours</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">Bookings auto-release after 10 minutes of no-show.</p>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500">Resource Type</span>
                <span className="font-medium text-gray-900 capitalize">{selectedResource?.type}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Capacity</span>
                <span className="font-medium text-gray-900">{selectedResource?.capacity} People</span>
              </div>
            </div>

            <DialogFooter>
              <Button type="submit" className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white rounded-xl shadow-lg shadow-gray-200">
                Confirm Booking
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
