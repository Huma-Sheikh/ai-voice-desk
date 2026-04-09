import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, Clock, User, Phone, MapPin, Plus, ChevronLeft,
  ChevronRight, MoreHorizontal, Check, X, Edit2, Trash2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import DashboardLayout from '@/components/dashboard/DashboardLayout';

export default function Appointments() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState('week');

  const appointments = [
    {
      id: 1,
      title: 'Dr. Appointment',
      customer: 'John Smith',
      phone: '(555) 123-4567',
      time: '10:00 AM',
      endTime: '10:30 AM',
      date: 'Today',
      type: 'Checkup',
      status: 'confirmed',
      bookedBy: 'AI Agent'
    },
    {
      id: 2,
      title: 'Consultation',
      customer: 'Sarah Johnson',
      phone: '(555) 234-5678',
      time: '11:30 AM',
      endTime: '12:00 PM',
      date: 'Today',
      type: 'New Patient',
      status: 'confirmed',
      bookedBy: 'AI Agent'
    },
    {
      id: 3,
      title: 'Follow-up Visit',
      customer: 'Mike Brown',
      phone: '(555) 345-6789',
      time: '2:00 PM',
      endTime: '2:30 PM',
      date: 'Today',
      type: 'Follow-up',
      status: 'pending',
      bookedBy: 'AI Agent'
    },
    {
      id: 4,
      title: 'Annual Checkup',
      customer: 'Emily Davis',
      phone: '(555) 456-7890',
      time: '9:00 AM',
      endTime: '9:45 AM',
      date: 'Tomorrow',
      type: 'Checkup',
      status: 'confirmed',
      bookedBy: 'AI Agent'
    },
    {
      id: 5,
      title: 'Consultation',
      customer: 'Robert Wilson',
      phone: '(555) 567-8901',
      time: '3:30 PM',
      endTime: '4:00 PM',
      date: 'Tomorrow',
      type: 'New Patient',
      status: 'confirmed',
      bookedBy: 'Manual'
    },
  ];

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const timeSlots = ['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'];

  const todayAppointments = appointments.filter(apt => apt.date === 'Today');
  const upcomingAppointments = appointments.filter(apt => apt.date !== 'Today');

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed': return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Confirmed</Badge>;
      case 'pending': return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">Pending</Badge>;
      case 'cancelled': return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Cancelled</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <DashboardLayout currentPage="Appointments">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Appointments</h1>
            <p className="text-slate-600">Manage all booked appointments</p>
          </div>
          <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white">
            <Plus className="w-4 h-4 mr-2" />
            New Appointment
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-violet-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">156</p>
                  <p className="text-sm text-slate-500">This Week</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <Check className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">142</p>
                  <p className="text-sm text-slate-500">Confirmed</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">8</p>
                  <p className="text-sm text-slate-500">Pending</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                  <X className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">6</p>
                  <p className="text-sm text-slate-500">Cancelled</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Calendar View */}
        <Tabs defaultValue="list" className="space-y-6">
          <div className="flex items-center justify-between">
            <TabsList>
              <TabsTrigger value="list">List View</TabsTrigger>
              <TabsTrigger value="calendar">Calendar</TabsTrigger>
            </TabsList>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="font-medium text-slate-900 min-w-[140px] text-center">
                January 2025
              </span>
              <Button variant="outline" size="icon">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <TabsContent value="list" className="space-y-6">
            {/* Today's Appointments */}
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Today</h2>
              <div className="space-y-3">
                {todayAppointments.map((apt) => (
                  <Card key={apt.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-16 text-center">
                            <p className="text-lg font-bold text-violet-600">{apt.time.split(' ')[0]}</p>
                            <p className="text-xs text-slate-500">{apt.time.split(' ')[1]}</p>
                          </div>
                          <div className="w-1 h-12 bg-violet-500 rounded-full" />
                          <div>
                            <p className="font-semibold text-slate-900">{apt.title}</p>
                            <div className="flex items-center gap-4 mt-1">
                              <span className="flex items-center gap-1 text-sm text-slate-500">
                                <User className="w-4 h-4" />
                                {apt.customer}
                              </span>
                              <span className="flex items-center gap-1 text-sm text-slate-500">
                                <Phone className="w-4 h-4" />
                                {apt.phone}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="outline">{apt.type}</Badge>
                          {getStatusBadge(apt.status)}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Edit2 className="w-4 h-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Check className="w-4 h-4 mr-2" />
                                Confirm
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600">
                                <Trash2 className="w-4 h-4 mr-2" />
                                Cancel
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Upcoming */}
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Upcoming</h2>
              <div className="space-y-3">
                {upcomingAppointments.map((apt) => (
                  <Card key={apt.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-16 text-center">
                            <p className="text-sm font-medium text-slate-600">{apt.date}</p>
                            <p className="text-lg font-bold text-slate-900">{apt.time.split(' ')[0]}</p>
                          </div>
                          <div className="w-1 h-12 bg-slate-300 rounded-full" />
                          <div>
                            <p className="font-semibold text-slate-900">{apt.title}</p>
                            <div className="flex items-center gap-4 mt-1">
                              <span className="flex items-center gap-1 text-sm text-slate-500">
                                <User className="w-4 h-4" />
                                {apt.customer}
                              </span>
                              <span className="flex items-center gap-1 text-sm text-slate-500">
                                <Phone className="w-4 h-4" />
                                {apt.phone}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="outline">{apt.type}</Badge>
                          {getStatusBadge(apt.status)}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Edit2 className="w-4 h-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Check className="w-4 h-4 mr-2" />
                                Confirm
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600">
                                <Trash2 className="w-4 h-4 mr-2" />
                                Cancel
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="calendar">
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <div className="min-w-[800px]">
                    {/* Week Header */}
                    <div className="grid grid-cols-8 border-b border-slate-200">
                      <div className="p-3 text-sm text-slate-500"></div>
                      {weekDays.map((day, idx) => (
                        <div key={day} className="p-3 text-center border-l border-slate-200">
                          <p className="text-sm text-slate-500">{day}</p>
                          <p className={`text-lg font-bold ${idx === 0 ? 'text-violet-600' : 'text-slate-900'}`}>
                            {20 + idx}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Time Grid */}
                    {timeSlots.map((time) => (
                      <div key={time} className="grid grid-cols-8 border-b border-slate-100">
                        <div className="p-3 text-sm text-slate-500 text-right pr-4">{time}</div>
                        {weekDays.map((day, idx) => (
                          <div key={`${day}-${time}`} className="p-1 border-l border-slate-100 min-h-[60px] relative">
                            {/* Sample appointments */}
                            {idx === 0 && time === '10:00 AM' && (
                              <div className="absolute inset-1 bg-violet-100 border-l-4 border-violet-500 rounded p-2">
                                <p className="text-xs font-medium text-violet-800 truncate">Dr. Appointment</p>
                                <p className="text-xs text-violet-600">John Smith</p>
                              </div>
                            )}
                            {idx === 0 && time === '2:00 PM' && (
                              <div className="absolute inset-1 bg-amber-100 border-l-4 border-amber-500 rounded p-2">
                                <p className="text-xs font-medium text-amber-800 truncate">Follow-up</p>
                                <p className="text-xs text-amber-600">Mike Brown</p>
                              </div>
                            )}
                            {idx === 1 && time === '9:00 AM' && (
                              <div className="absolute inset-1 bg-emerald-100 border-l-4 border-emerald-500 rounded p-2">
                                <p className="text-xs font-medium text-emerald-800 truncate">Checkup</p>
                                <p className="text-xs text-emerald-600">Emily Davis</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}