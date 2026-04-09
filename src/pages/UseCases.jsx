import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { 
  ArrowRight, Headphones, Shield, CheckCircle2,
  Building2, Home, UtensilsCrossed, Briefcase,
  Stethoscope, Car, GraduationCap, Wrench
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function UseCases() {
  const industries = [
    {
      icon: Stethoscope,
      name: "Healthcare",
      color: "from-red-500 to-rose-500",
      bgColor: "bg-red-50",
      textColor: "text-red-600",
      description: "HIPAA-compliant voice AI for medical practices, clinics, and healthcare providers.",
      useCases: [
        "Patient appointment scheduling",
        "Prescription refill requests",
        "Insurance verification",
        "After-hours triage routing",
        "Appointment reminders & confirmations",
        "New patient intake"
      ],
      stats: { calls: "50K+", saved: "800hrs", satisfaction: "97%" },
      testimonial: {
        quote: "We've reduced no-shows by 60% and freed up our staff to focus on patient care.",
        author: "Dr. Jennifer Martinez",
        role: "Medical Director, HealthFirst Clinic"
      }
    },
    {
      icon: Home,
      name: "Real Estate",
      color: "from-blue-500 to-cyan-500",
      bgColor: "bg-blue-50",
      textColor: "text-blue-600",
      description: "Never miss a potential buyer or seller. Capture leads and schedule showings 24/7.",
      useCases: [
        "Property inquiry handling",
        "Showing appointment scheduling",
        "Lead qualification & scoring",
        "Open house RSVP management",
        "Buyer/seller matching",
        "Market update calls"
      ],
      stats: { calls: "35K+", saved: "600hrs", satisfaction: "95%" },
      testimonial: {
        quote: "Our lead capture rate increased by 3x. The AI qualifies leads better than most agents.",
        author: "Michael Torres",
        role: "Broker, Coastal Realty"
      }
    },
    {
      icon: UtensilsCrossed,
      name: "Restaurants",
      color: "from-orange-500 to-amber-500",
      bgColor: "bg-orange-50",
      textColor: "text-orange-600",
      description: "Handle reservations, takeout orders, and customer inquiries without missing a beat.",
      useCases: [
        "Reservation management",
        "Takeout order processing",
        "Menu inquiries & allergies",
        "Wait time updates",
        "Special event bookings",
        "Hours & location info"
      ],
      stats: { calls: "100K+", saved: "1,200hrs", satisfaction: "98%" },
      testimonial: {
        quote: "We handle 200+ calls daily without any staff involvement. It's a game changer.",
        author: "Emma Williams",
        role: "GM, The Golden Fork"
      }
    },
    {
      icon: Briefcase,
      name: "Professional Services",
      color: "from-violet-500 to-purple-500",
      bgColor: "bg-violet-50",
      textColor: "text-violet-600",
      description: "Law firms, accounting, consulting — professional client intake and scheduling.",
      useCases: [
        "Consultation scheduling",
        "Client intake & screening",
        "Case status updates",
        "Document request handling",
        "Callback scheduling",
        "Urgency prioritization"
      ],
      stats: { calls: "25K+", saved: "500hrs", satisfaction: "96%" },
      testimonial: {
        quote: "Our intake process is now 24/7. We've captured leads we would have lost.",
        author: "Sarah Chen",
        role: "Partner, Chen & Associates Law"
      }
    },
    {
      icon: Car,
      name: "Automotive",
      color: "from-slate-600 to-slate-800",
      bgColor: "bg-slate-100",
      textColor: "text-slate-700",
      description: "Service appointments, parts inquiries, and sales lead capture for dealerships.",
      useCases: [
        "Service appointment booking",
        "Parts availability checks",
        "Test drive scheduling",
        "Recall notification handling",
        "Financing inquiries",
        "Inventory questions"
      ],
      stats: { calls: "40K+", saved: "700hrs", satisfaction: "94%" },
      testimonial: {
        quote: "We book 50% more service appointments and never miss a sales lead.",
        author: "James Miller",
        role: "GM, AutoMax Dealerships"
      }
    },
    {
      icon: GraduationCap,
      name: "Education",
      color: "from-emerald-500 to-teal-500",
      bgColor: "bg-emerald-50",
      textColor: "text-emerald-600",
      description: "Schools, tutoring centers, and educational institutions streamline communications.",
      useCases: [
        "Enrollment inquiries",
        "Class scheduling",
        "Parent communication",
        "Attendance notifications",
        "Event registration",
        "Tuition & billing info"
      ],
      stats: { calls: "20K+", saved: "400hrs", satisfaction: "95%" },
      testimonial: {
        quote: "Parents love the instant responses. Our admin team is 40% more productive.",
        author: "Lisa Thompson",
        role: "Director, Bright Minds Academy"
      }
    },
    {
      icon: Wrench,
      name: "Home Services",
      color: "from-yellow-500 to-orange-500",
      bgColor: "bg-yellow-50",
      textColor: "text-yellow-600",
      description: "Plumbers, electricians, HVAC, and contractors never miss an emergency call.",
      useCases: [
        "Emergency dispatch",
        "Service scheduling",
        "Quote requests",
        "Job status updates",
        "After-hours support",
        "Follow-up scheduling"
      ],
      stats: { calls: "60K+", saved: "900hrs", satisfaction: "97%" },
      testimonial: {
        quote: "We capture every emergency call now. Revenue is up 35% since implementation.",
        author: "Tom Henderson",
        role: "Owner, Henderson HVAC"
      }
    },
    {
      icon: Building2,
      name: "Property Management",
      color: "from-indigo-500 to-blue-500",
      bgColor: "bg-indigo-50",
      textColor: "text-indigo-600",
      description: "Handle tenant inquiries, maintenance requests, and leasing calls efficiently.",
      useCases: [
        "Maintenance requests",
        "Leasing inquiries",
        "Rent payment reminders",
        "Move-in/out scheduling",
        "Emergency routing",
        "Property information"
      ],
      stats: { calls: "45K+", saved: "750hrs", satisfaction: "96%" },
      testimonial: {
        quote: "Tenant satisfaction improved dramatically with 24/7 response capability.",
        author: "Amanda Foster",
        role: "VP Operations, Metro Properties"
      }
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to={createPageUrl('Home')} className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <Headphones className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900">VoiceDesk AI</span>
            </Link>
            
            <div className="hidden md:flex items-center gap-8">
              <Link to={createPageUrl('Product')} className="text-slate-600 hover:text-slate-900 transition-colors font-medium">Product</Link>
              <Link to={createPageUrl('UseCases')} className="text-violet-600 font-medium">Use Cases</Link>
              <Link to={createPageUrl('Pricing')} className="text-slate-600 hover:text-slate-900 transition-colors font-medium">Pricing</Link>
              <Link to={createPageUrl('FAQ')} className="text-slate-600 hover:text-slate-900 transition-colors font-medium">FAQ</Link>
            </div>

            <div className="flex items-center gap-3">
              <Link to={createPageUrl('Dashboard')}>
                <Button variant="ghost" className="text-slate-600 font-medium">Sign In</Button>
              </Link>
              <Link to={createPageUrl('Dashboard')}>
                <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-medium px-6">
                  Start Free Trial
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="bg-violet-100 text-violet-700 hover:bg-violet-100 mb-6 py-1.5 px-4 text-sm font-medium">
              Industry Solutions
            </Badge>
            <h1 className="text-5xl lg:text-6xl font-bold text-slate-900 mb-6 max-w-4xl mx-auto leading-tight">
              AI Voice Agents for Every Industry
            </h1>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              See how businesses across industries are using VoiceDesk AI to handle calls, 
              book appointments, and grow their operations.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Industry Cards */}
      <section className="pb-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="space-y-32">
            {industries.map((industry, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="scroll-mt-32"
                id={industry.name.toLowerCase().replace(/\s+/g, '-')}
              >
                <div className={`grid lg:grid-cols-2 gap-12 items-center ${idx % 2 === 1 ? '' : ''}`}>
                  <div className={idx % 2 === 1 ? 'lg:order-2' : ''}>
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${industry.color} flex items-center justify-center mb-6`}>
                      <industry.icon className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-4xl font-bold text-slate-900 mb-4">{industry.name}</h2>
                    <p className="text-lg text-slate-600 mb-8">{industry.description}</p>
                    
                    <div className="grid grid-cols-2 gap-4 mb-8">
                      {industry.useCases.map((useCase, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                          <span className="text-slate-700 text-sm">{useCase}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-6 mb-8">
                      <div>
                        <p className="text-3xl font-bold text-slate-900">{industry.stats.calls}</p>
                        <p className="text-sm text-slate-500">Calls handled</p>
                      </div>
                      <div>
                        <p className="text-3xl font-bold text-emerald-600">{industry.stats.saved}</p>
                        <p className="text-sm text-slate-500">Hours saved/mo</p>
                      </div>
                      <div>
                        <p className="text-3xl font-bold text-violet-600">{industry.stats.satisfaction}</p>
                        <p className="text-sm text-slate-500">Satisfaction</p>
                      </div>
                    </div>

                    <Link to={createPageUrl('Dashboard')}>
                      <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-semibold">
                        Start Free Trial
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  </div>

                  <div className={`${industry.bgColor} rounded-3xl p-8 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                      <div className="flex items-center gap-4 mb-4">
                        <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${industry.color} flex items-center justify-center`}>
                          <industry.icon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">Sample Call Flow</p>
                          <p className="text-sm text-slate-500">{industry.name} Example</p>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="bg-slate-50 rounded-xl p-3">
                          <p className="text-xs text-slate-500 mb-1">Caller</p>
                          <p className="text-sm text-slate-700">
                            {industry.name === "Healthcare" && "I need to schedule a checkup with Dr. Smith."}
                            {industry.name === "Real Estate" && "I'm interested in the property on Oak Street."}
                            {industry.name === "Restaurants" && "I'd like to make a reservation for 6 people."}
                            {industry.name === "Professional Services" && "I need to speak with an attorney about a contract."}
                            {industry.name === "Automotive" && "My car needs an oil change and tire rotation."}
                            {industry.name === "Education" && "What classes do you have available for my 5-year-old?"}
                            {industry.name === "Home Services" && "My AC stopped working. I need someone urgently!"}
                            {industry.name === "Property Management" && "I have a water leak in my apartment."}
                          </p>
                        </div>
                        <div className={`${industry.bgColor} rounded-xl p-3 border ${industry.textColor} border-opacity-30`}>
                          <p className={`text-xs ${industry.textColor} mb-1`}>AI Response</p>
                          <p className="text-sm text-slate-700">
                            {industry.name === "Healthcare" && "I'd be happy to help schedule that for you. Dr. Smith has availability Tuesday at 10 AM or Thursday at 2 PM. Which works better?"}
                            {industry.name === "Real Estate" && "Great choice! That's a beautiful 3-bedroom listing. I can schedule a showing for you. What day works best?"}
                            {industry.name === "Restaurants" && "Perfect! For 6 guests, I have openings at 7 PM and 8:30 PM this Saturday. Would either of those work?"}
                            {industry.name === "Professional Services" && "I can help schedule a consultation. May I ask a few questions to match you with the right attorney?"}
                            {industry.name === "Automotive" && "I can get that scheduled for you right away. We have an opening tomorrow at 9 AM. Would that work?"}
                            {industry.name === "Education" && "We have wonderful programs for that age group! Let me share our availability and schedule a tour."}
                            {industry.name === "Home Services" && "I understand this is urgent. Let me get you scheduled with our next available technician today."}
                            {industry.name === "Property Management" && "I'm sorry to hear that. Let me log this as an emergency maintenance request and dispatch someone immediately."}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Testimonial */}
                    <div className="bg-white/80 rounded-xl p-6">
                      <p className="text-slate-700 italic mb-4">"{industry.testimonial.quote}"</p>
                      <div>
                        <p className="font-semibold text-slate-900">{industry.testimonial.author}</p>
                        <p className="text-sm text-slate-500">{industry.testimonial.role}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 bg-gradient-to-br from-slate-900 to-slate-800">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-white mb-6">
              Don't see your industry?
            </h2>
            <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
              VoiceDesk AI is customizable for any business. Schedule a demo to see how we can tailor our solution for you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={createPageUrl('Contact')}>
                <Button size="lg" className="bg-white text-slate-900 hover:bg-slate-100 font-semibold px-10 h-14 text-lg">
                  Schedule a Demo
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to={createPageUrl('Dashboard')}>
                <Button size="lg" variant="outline" className="border-2 border-slate-600 text-white hover:bg-slate-800 font-semibold px-10 h-14 text-lg">
                  Start Free Trial
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <Headphones className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">VoiceDesk AI</span>
            </div>
            <p className="text-slate-500 text-sm">© 2025 VoiceDesk AI. All rights reserved.</p>
            <div className="flex items-center gap-6 text-slate-500 text-sm">
              <span className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                SOC 2 Certified
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}