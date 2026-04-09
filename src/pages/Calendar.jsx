import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { 
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, 
  Settings, Clock, MapPin, Users, Video, Phone, MoreHorizontal,
  Edit2, Trash2, Link2, CheckCircle2, AlertCircle, List, CalendarDays
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import IntegrationSetup from '@/components/IntegrationSetup';

export default function Calendar() {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedTime, setSelectedTime] = useState(null);
  const [showNewEvent, setShowNewEvent] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [showIntegrations, setShowIntegrations] = useState(false);
  const [showAvailability, setShowAvailability] = useState(false);
  const [viewMode, setViewMode] = useState('list');
  const [weekStart, setWeekStart] = useState(1);
  const [selectedIntegration, setSelectedIntegration] = useState(null);
  const [showIntegrationSetup, setShowIntegrationSetup] = useState(false);
  const [eventList, setEventList] = useState([]);
  const [newEventData, setNewEventData] = useState({ title: '', date: today.toISOString().split('T')[0], startTime: '09:00', endTime: '10:00', type: 'appointment', customType: '' });
  const [integrations, setIntegrations] = useState([
    { id: 'calcom', name: 'Cal.com', icon: '📅', connected: false, description: 'Primary calendar - sync availability and bookings', accounts: [], primary: true },
    { id: 'calendly', name: 'Calendly', icon: '📆', connected: false, description: 'Connect Calendly availability', accounts: [] },
  ]);
  const [availability, setAvailability] = useState({
   Monday: [{ startTime: '09:00', endTime: '17:00' }],
   Tuesday: [{ startTime: '09:00', endTime: '17:00' }],
   Wednesday: [{ startTime: '09:00', endTime: '17:00' }],
   Thursday: [{ startTime: '09:00', endTime: '17:00' }],
   Friday: [{ startTime: '09:00', endTime: '17:00' }],
   Saturday: [],
   Sunday: []
  });

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // Load current sub-account data (availability and events)
  useEffect(() => {
    const loadSubAccountData = async () => {
      try {
        const subAccountId = localStorage.getItem('currentSubAccountId');
        if (!subAccountId) return;

        // Load availability
        const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
        if (subAccounts.length > 0 && subAccounts[0].availability) {
          setAvailability(subAccounts[0].availability);
        }

        // Load events for this sub-account and current month
        const events = await base44.entities.CalendarEvent.filter({ 
          sub_account_id: subAccountId 
        });
        
        // Transform events to the format expected by the UI
        const transformedEvents = events.map(event => {
          const eventDate = new Date(event.date);
          return {
            id: event.id,
            title: event.title,
            start: event.start_time,
            end: event.end_time,
            date: eventDate.getDate(),
            type: event.type,
            color: event.color || 'violet',
            googleEventId: event.google_event_id
          };
        }).filter(event => {
          const eventDate = new Date(event.date);
          return eventDate.getMonth() === currentDate.getMonth() && 
                 eventDate.getFullYear() === currentDate.getFullYear();
        });
        
        setEventList(transformedEvents);
      } catch (err) {
        console.error('Failed to load sub-account data:', err);
      }
    };
    loadSubAccountData();
  }, [currentDate]);

  // Load connected integrations on mount and when dialog opens
  useEffect(() => {
    const loadIntegrations = async () => {
      try {
        const subAccountId = localStorage.getItem('currentSubAccountId');
        if (!subAccountId) return;

        const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
        const subAccount = subAccounts[0];

        if (subAccount && subAccount.integrations) {
          const calcomConnected = !!subAccount.integrations.calcom?.api_key;
          const calendlyConnected = !!subAccount.integrations.calendly?.api_key;
          
          setIntegrations(prev => prev.map(integration => {
            if (integration.id === 'calcom') {
              return { ...integration, connected: calcomConnected };
            }
            if (integration.id === 'calendly') {
              return { ...integration, connected: calendlyConnected };
            }
            return integration;
          }));
        }
      } catch (err) {
        console.error('Failed to load integrations:', err);
      }
    };
    loadIntegrations();
  }, [showIntegrations]);

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const maxWeekStart = Math.max(1, daysInMonth - 6);
  const weekDates = Array.from({ length: 7 }, (_, i) => weekStart + i).filter(d => d <= daysInMonth);



  const getEventPosition = (event) => {
    const [hours, minutes] = event.start.split(':').map(Number);
    const top = (hours + minutes / 60) * 60; // 60px per hour
    const [endHours, endMinutes] = event.end.split(':').map(Number);
    const duration = (endHours + endMinutes / 60) - (hours + minutes / 60);
    const height = duration * 60;
    return { top, height };
  };

  return (
    <DashboardLayout currentPage="Calendar">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => {
              const newDate = new Date(currentDate);
              newDate.setMonth(newDate.getMonth() - 1);
              setCurrentDate(newDate);
              setWeekStart(1);
            }}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-2xl font-bold text-slate-900">
              {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </h1>
            <Button variant="outline" size="icon" onClick={() => {
              const newDate = new Date(currentDate);
              newDate.setMonth(newDate.getMonth() + 1);
              setCurrentDate(newDate);
              setWeekStart(1);
            }}>
              <ChevronRight className="w-4 h-4" />
            </Button>
            <Button variant="outline" onClick={() => {
              const today = new Date();
              setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1));
              setWeekStart(1);
            }}>
              Today
            </Button>
          </div>
          <div className="flex gap-3">
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
              <Button 
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className={viewMode === 'list' ? 'bg-white shadow-sm' : ''}
              >
                <List className="w-4 h-4 mr-2" />
                List View
              </Button>
              <Button 
                variant={viewMode === 'calendar' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('calendar')}
                className={viewMode === 'calendar' ? 'bg-white shadow-sm' : ''}
              >
                <CalendarDays className="w-4 h-4 mr-2" />
                Calendar View
              </Button>
            </div>
            <Button variant="outline" onClick={() => setShowAvailability(true)}>
              <Clock className="w-4 h-4 mr-2" />
              Availability
            </Button>
            <Button variant="outline" onClick={() => setShowIntegrations(true)}>
              <Link2 className="w-4 h-4 mr-2" />
              Integrations
            </Button>
            <Button 
              className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
              onClick={() => setShowNewEvent(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Event
            </Button>
          </div>
        </div>

        {/* List View */}
        {viewMode === 'list' && (
          <div className="space-y-6">
            {/* Upcoming Appointments */}
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Upcoming</h2>
              <div className="space-y-3">
                {eventList.filter(e => e.date >= 20).map((event) => (
                    <Card key={event.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <div className={`w-1 h-12 rounded-full bg-${event.color}-500`} />
                              <div>
                                <h3 className="font-semibold text-slate-900">{event.title}</h3>
                                <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-4 h-4" />
                                    {new Date(2025, 0, event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} • {event.start} - {event.end}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="ml-4 pl-4 border-l border-slate-200 space-y-2">
                              <div className="flex items-center gap-2 text-sm text-slate-600">
                                <Users className="w-4 h-4 text-slate-400" />
                                <span>John Smith</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-slate-600">
                                <Phone className="w-4 h-4 text-slate-400" />
                                <span>(555) 123-4567</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-slate-600">
                                <MapPin className="w-4 h-4 text-slate-400" />
                                <span>john@email.com</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">Reschedule</Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="text-red-600 hover:text-red-700"
                              onClick={async () => {
                                await base44.entities.CalendarEvent.delete(event.id);
                                setEventList(eventList.filter(e => e.id !== event.id));
                                toast.success('Event cancelled');
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </div>

            {/* Past Appointments */}
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Past</h2>
              <div className="space-y-3 opacity-60">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-1 h-12 rounded-full bg-slate-300" />
                          <div>
                            <h3 className="font-semibold text-slate-900">Annual Checkup - Robert Johnson</h3>
                            <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                              <span className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                Jan 19 • 2:00 PM - 2:45 PM
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-slate-500">Completed</Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* Calendar Grid */}
        {viewMode === 'calendar' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {/* Week Navigation */}
          <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-slate-50">
            <div className="text-sm text-slate-600">Week of {currentDate.toLocaleString('default', { month: 'short' })} {weekStart}</div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm"
                disabled={weekStart <= 1}
                onClick={() => setWeekStart(Math.max(1, weekStart - 7))}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                disabled={weekStart + 7 > daysInMonth}
                onClick={() => setWeekStart(Math.min(maxWeekStart, weekStart + 7))}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Week Header */}
          <div className="grid grid-cols-8 border-b border-slate-200 bg-slate-50">
            <div className="p-3 border-r border-slate-200"></div>
            {weekDates.map((date, idx) => (
              <div key={idx} className="p-3 border-r border-slate-200 text-center">
                <div className="text-xs text-slate-500">{weekDays[(firstDayOfMonth + date - 1) % 7]}</div>
                <div className={`text-lg font-semibold ${date === today.getDate() && currentDate.getMonth() === today.getMonth() ? 'text-violet-600' : 'text-slate-900'}`}>
                  {date}
                </div>
              </div>
            ))}
          </div>

          {/* Time Grid */}
          <div className="grid grid-cols-8 relative" style={{ height: '1440px' }}>
            {/* Time Column */}
            <div className="border-r border-slate-200">
              {hours.map((hour) => (
                <div key={hour} className="h-[60px] border-b border-slate-100 px-2 text-xs text-slate-500 text-right pt-1">
                  {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
                </div>
              ))}
            </div>

            {/* Day Columns */}
            {weekDates.map((date, dayIdx) => {
              const dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), date);
              const dayName = daysOfWeek[dateObj.getDay()];
              const dayAvailability = availability[dayName] || [];
              
              return (
              <div key={dayIdx} className="relative border-r border-slate-200">
                {hours.map((hour) => {
                  // Check if this hour is in availability
                  const isAvailable = dayAvailability.some(slot => {
                    const [startHour] = slot.startTime.split(':').map(Number);
                    const [endHour] = slot.endTime.split(':').map(Number);
                    return hour >= startHour && hour < endHour;
                  });

                  return (
                    <div
                      key={hour}
                      className={`h-[60px] border-b border-slate-100 hover:bg-violet-50 transition-colors cursor-pointer ${
                        isAvailable ? 'bg-blue-50' : ''
                      }`}
                      onClick={() => {
                        setSelectedTime({ date, hour });
                        setShowNewEvent(true);
                      }}
                    />
                  );
                })}
                
                {/* Events */}
                {eventList
                   .filter(event => event.date === date)
                   .map(event => {
                    const { top, height } = getEventPosition(event);
                    return (
                      <div
                        key={event.id}
                        className={`absolute left-1 right-1 bg-${event.color}-100 border-l-4 border-${event.color}-500 rounded px-2 py-1 cursor-pointer hover:shadow-md transition-all overflow-hidden`}
                        style={{ top: `${top}px`, height: `${height}px`, zIndex: 10 }}
                      >
                        <div className="flex items-center justify-between">
                          <p className={`text-xs font-semibold text-${event.color}-800 truncate`}>
                            {event.title}
                          </p>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button className="hover:bg-white/50 rounded p-0.5">
                                <MoreHorizontal className="w-3 h-3" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                               onClick={async () => {
                                 // Fetch the full event from the database to get the correct date
                                 const fullEvent = await base44.entities.CalendarEvent.filter({ id: event.id });
                                 const eventDate = fullEvent[0]?.date || newEventData.date;

                                 setEditingEvent(event);
                                 setNewEventData({
                                   title: event.title,
                                   date: eventDate,
                                   startTime: event.start,
                                   endTime: event.end,
                                   type: event.type,
                                   customType: ''
                                 });
                                 setShowNewEvent(true);
                               }}
                              >
                                <Edit2 className="w-4 h-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                               className="text-red-600"
                               onClick={async () => {
                                 await base44.entities.CalendarEvent.delete(event.id);
                                 setEventList(eventList.filter(e => e.id !== event.id));
                                 toast.success('Event deleted');
                               }}
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                        <p className={`text-xs text-${event.color}-600`}>
                          {event.start} - {event.end}
                        </p>
                      </div>
                    );
                    })}
                    </div>
                    );
                    })}
                    </div>
                    </div>
                    )}

        {/* New Event Modal */}
        <Dialog open={showNewEvent} onOpenChange={(open) => {
          if (!open) {
            setShowNewEvent(false);
            setEditingEvent(null);
            const today = new Date();
            setNewEventData({ title: '', date: today.toISOString().split('T')[0], startTime: '09:00', endTime: '10:00', type: 'appointment', customType: '' });
          } else {
            setShowNewEvent(true);
          }
        }}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{editingEvent ? 'Edit Event' : 'Create New Event'}</DialogTitle>
              <DialogDescription>{editingEvent ? 'Update your event details' : 'Schedule a new appointment or meeting'}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Event Title</Label>
                <Input 
                  placeholder="e.g., Dr. Appointment"
                  value={newEventData.title}
                  onChange={(e) => setNewEventData({...newEventData, title: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input 
                    type="date"
                    value={newEventData.date}
                    onChange={(e) => setNewEventData({...newEventData, date: e.target.value})}
                  />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Time</Label>
                  <Input 
                    type="time" 
                    value={newEventData.startTime}
                    onChange={(e) => setNewEventData({...newEventData, startTime: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>End Time</Label>
                  <Input 
                    type="time"
                    value={newEventData.endTime}
                    onChange={(e) => setNewEventData({...newEventData, endTime: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={newEventData.type} onValueChange={(value) => setNewEventData({...newEventData, type: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="appointment">Appointment</SelectItem>
                    <SelectItem value="meeting">Meeting</SelectItem>
                    <SelectItem value="call">Phone Call</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {newEventData.type === 'other' && (
                <div className="space-y-2">
                  <Label>Specify Event Type</Label>
                  <Input 
                    placeholder="e.g., Training, Workshop, etc."
                    value={newEventData.customType}
                    onChange={(e) => setNewEventData({...newEventData, customType: e.target.value})}
                  />
                </div>
              )}
              <div className="flex gap-3 justify-end">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowNewEvent(false);
                    setEditingEvent(null);
                    setSelectedTime(null);
                    const today = new Date();
                    setNewEventData({ title: '', date: today.toISOString().split('T')[0], startTime: '09:00', endTime: '10:00', type: 'appointment', customType: '' });
                  }}
                >
                  Cancel
                </Button>
                <Button 
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
                  onClick={async () => {
                    if (newEventData.title.trim()) {
                      const eventTitle = newEventData.type === 'other' && newEventData.customType.trim()
                        ? `${newEventData.title} - ${newEventData.customType}`
                        : newEventData.title;
                      const dateObj = new Date(newEventData.date + 'T00:00:00');
                      const dayOfMonth = dateObj.getDate();

                      if (editingEvent) {
                        // Update existing event in database
                        await base44.entities.CalendarEvent.update(editingEvent.id, {
                          title: eventTitle,
                          date: newEventData.date,
                          start_time: newEventData.startTime,
                          end_time: newEventData.endTime,
                          type: newEventData.type === 'other' ? newEventData.customType : newEventData.type,
                        });

                        const updatedEvent = {
                          ...editingEvent,
                          title: eventTitle,
                          start: newEventData.startTime,
                          end: newEventData.endTime,
                          type: newEventData.type === 'other' ? newEventData.customType : newEventData.type,
                        };
                        setEventList(eventList.map(e => e.id === editingEvent.id ? updatedEvent : e));
                        

                        
                        setEditingEvent(null);
                        toast.success('Event updated');
                      } else {
                        // Create new event
                        const subAccountId = localStorage.getItem('currentSubAccountId');
                        const color = ['violet', 'blue', 'emerald', 'amber'][Math.floor(Math.random() * 4)];
                        
                        const createdEvent = await base44.entities.CalendarEvent.create({
                          sub_account_id: subAccountId,
                          title: eventTitle,
                          date: newEventData.date,
                          start_time: newEventData.startTime,
                          end_time: newEventData.endTime,
                          type: newEventData.type === 'other' ? newEventData.customType : newEventData.type,
                          color,
                          status: 'scheduled'
                        });

                        const newEvent = {
                          id: createdEvent.id,
                          title: eventTitle,
                          start: newEventData.startTime,
                          end: newEventData.endTime,
                          date: dayOfMonth,
                          type: newEventData.type === 'other' ? newEventData.customType : newEventData.type,
                          color
                        };
                        setEventList([...eventList, newEvent]);

                         // Sync to connected calendars
                         const calcomIntegration = integrations.find(i => i.id === 'calcom');
                         const calendlyIntegration = integrations.find(i => i.id === 'calendly');

                         if (calcomIntegration?.connected) {
                           try {
                             await base44.functions.invoke('createCalcomEvent', {
                               title: eventTitle,
                               startTime: newEventData.startTime,
                               endTime: newEventData.endTime,
                               date: newEventData.date,
                               eventType: newEventData.type === 'other' ? newEventData.customType : newEventData.type
                             });
                             toast.success('Event synced to Cal.com');
                           } catch (err) {
                             console.error('Failed to sync to Cal.com:', err);
                           }
                         }

                         if (calendlyIntegration?.connected) {
                           try {
                             await base44.functions.invoke('createCalendlyEvent', {
                               title: eventTitle,
                               startTime: newEventData.startTime,
                               endTime: newEventData.endTime,
                               date: newEventData.date,
                               eventType: newEventData.type === 'other' ? newEventData.customType : newEventData.type
                             });
                             toast.success('Event synced to Calendly');
                           } catch (err) {
                             console.error('Failed to sync to Calendly:', err);
                           }
                         }
                      }

                       setShowNewEvent(false);
                       setSelectedTime(null);
                       const today = new Date();
                       setNewEventData({ title: '', date: today.toISOString().split('T')[0], startTime: '09:00', endTime: '10:00', type: 'appointment', customType: '' });
                    }
                  }}
                >
                  {editingEvent ? 'Update Event' : 'Create Event'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Availability Modal */}
        <Dialog open={showAvailability} onOpenChange={setShowAvailability}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Set Your Availability</DialogTitle>
              <DialogDescription>Define when you're available for appointments. Add multiple time slots per day (e.g., 9am-12pm and 2pm-6pm).</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4 max-h-[500px] overflow-y-auto">
              {daysOfWeek.map((day) => (
                <div key={day} className="p-4 rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-medium text-slate-900">{day}</p>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        const updated = { ...availability };
                        updated[day] = [...updated[day], { startTime: '09:00', endTime: '17:00' }];
                        setAvailability(updated);
                      }}
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Add Slot
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {availability[day].map((slot, slotIdx) => (
                      <div key={slotIdx} className="flex items-center gap-2">
                        <Input 
                          type="time"
                          value={slot.startTime}
                          onChange={(e) => {
                            const updated = { ...availability };
                            updated[day][slotIdx].startTime = e.target.value;
                            setAvailability(updated);
                          }}
                          className="w-24"
                        />
                        <span className="text-slate-500">to</span>
                        <Input 
                          type="time"
                          value={slot.endTime}
                          onChange={(e) => {
                            const updated = { ...availability };
                            updated[day][slotIdx].endTime = e.target.value;
                            setAvailability(updated);
                          }}
                          className="w-24"
                        />
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => {
                            const updated = { ...availability };
                            updated[day] = updated[day].filter((_, i) => i !== slotIdx);
                            setAvailability(updated);
                          }}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    {availability[day].length === 0 && (
                      <p className="text-sm text-slate-500 italic">Unavailable</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-blue-900">Visual Feedback</p>
                  <p className="text-sm text-blue-700">
                    Available time slots will be highlighted in light blue on the calendar view.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button variant="outline" onClick={() => setShowAvailability(false)}>Cancel</Button>
              <Button 
                className="bg-gradient-to-r from-violet-600 to-indigo-600" 
                onClick={async () => {
                  try {
                    const subAccountId = localStorage.getItem('currentSubAccountId');
                    if (subAccountId) {
                      await base44.entities.SubAccount.update(subAccountId, { availability });
                      toast.success('Availability saved successfully');
                      setShowAvailability(false);
                    } else {
                      toast.error('No sub-account selected');
                    }
                  } catch (err) {
                    console.error('Failed to save availability:', err);
                    toast.error('Failed to save availability');
                  }
                }}
              >
                Save Availability
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Integration Setup Modal */}
        <IntegrationSetup 
          integration={selectedIntegration} 
          open={showIntegrationSetup} 
          onClose={() => setShowIntegrationSetup(false)}
          onConnected={async (action, email) => {
            if (action === 'connected') {
              const integrationId = selectedIntegration?.name === 'Calendly' ? 'calendly' : 'calcom';
              setIntegrations(integrations.map(i => i.id === integrationId ? { ...i, connected: true, accounts: [email] } : i));
              toast.success(`Connected to ${selectedIntegration?.name}`);
            } else if (action === 'disconnected') {
              const integrationId = selectedIntegration?.name === 'Calendly' ? 'calendly' : 'calcom';
              setIntegrations(integrations.map(i => i.id === integrationId ? { ...i, connected: false, accounts: [] } : i));
            }
            // Recharger les intégrations après connexion/déconnexion
            const subAccountId = localStorage.getItem('currentSubAccountId');
            if (subAccountId) {
              const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
              const subAccount = subAccounts[0];
              if (subAccount && subAccount.integrations) {
                const calcomConnected = !!subAccount.integrations.calcom?.api_key;
                const calendlyConnected = !!subAccount.integrations.calendly?.api_key;
                
                setIntegrations(prev => prev.map(integration => {
                  if (integration.id === 'calcom') {
                    return { ...integration, connected: calcomConnected };
                  }
                  if (integration.id === 'calendly') {
                    return { ...integration, connected: calendlyConnected };
                  }
                  return integration;
                }));
              }
            }
          }}
        />

        {/* Integrations Modal */}
        <Dialog open={showIntegrations} onOpenChange={setShowIntegrations}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Calendar Integrations</DialogTitle>
              <DialogDescription>Connect your calendar services to sync appointments</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              {integrations.map((integration) => (
                <Card key={integration.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                      <div className="text-3xl">{integration.icon}</div>
                      <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-slate-900">{integration.name}</h3>
                        {integration.primary && (
                          <Badge className="bg-violet-100 text-violet-700 text-xs">Primary</Badge>
                        )}
                      </div>
                      <p className="text-sm text-slate-500">{integration.description}</p>
                      {integration.connected && integration.accounts.length > 0 && (
                        <div className="mt-2">
                          <Badge className="bg-emerald-100 text-emerald-700">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            {integration.accounts[0]}
                          </Badge>
                        </div>
                      )}
                      </div>
                      </div>
                      <Button 
                        variant={integration.connected ? 'outline' : 'default'}
                        size="sm"
                        className={!integration.connected ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white' : ''}
                        onClick={async () => {
                           if (integration.id === 'calcom') {
                             if (integration.connected) {
                               try {
                                 const subAccountId = localStorage.getItem('currentSubAccountId');
                                 const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
                                 const subAccount = subAccounts[0];

                                 const updatedIntegrations = { ...(subAccount.integrations || {}) };
                                 delete updatedIntegrations.calcom;

                                 await base44.entities.SubAccount.update(subAccountId, {
                                   integrations: updatedIntegrations
                                 });

                                 setIntegrations(integrations.map(i => i.id === 'calcom' ? { ...i, connected: false, accounts: [] } : i));
                                 toast.success('Disconnected from Cal.com');
                               } catch (err) {
                                 toast.error('Failed to disconnect');
                               }
                             } else {
                               setSelectedIntegration({ name: 'Cal.com', logo: '📅', description: 'Primary calendar - sync availability and bookings', connected: false });
                               setShowIntegrationSetup(true);
                             }
                           } else if (integration.id === 'calendly') {
                             if (integration.connected) {
                               try {
                                 const subAccountId = localStorage.getItem('currentSubAccountId');
                                 const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
                                 const subAccount = subAccounts[0];

                                 const updatedIntegrations = { ...(subAccount.integrations || {}) };
                                 delete updatedIntegrations.calendly;

                                 await base44.entities.SubAccount.update(subAccountId, {
                                   integrations: updatedIntegrations
                                 });

                                 setIntegrations(integrations.map(i => i.id === 'calendly' ? { ...i, connected: false, accounts: [] } : i));
                                 toast.success('Disconnected from Calendly');
                               } catch (err) {
                                 toast.error('Failed to disconnect');
                               }
                             } else {
                               setSelectedIntegration({ name: 'Calendly', logo: '📆', description: 'Connect Calendly availability', connected: false });
                               setShowIntegrationSetup(true);
                             }
                           }
                         }}
                      >
                        {integration.connected ? 'Disconnect' : 'Connect'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-900">Two-way Sync</p>
                    <p className="text-sm text-blue-700">
                      All appointments created by AI agents will automatically sync to your connected calendars.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}