import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  LayoutGrid,
  Menu,
  Plus,
  Search,
  ShoppingBag,
  Sprout,
  User,
} from 'lucide-react';
import { Product } from '../types/agrirent';

export type AppRoute =
  | '/'
  | '/login'
  | '/farmer/auth'
  | '/farmer'
  | '/vendor'
  | '/admin/auth'
  | '/admin'
  | '/expert/auth'
  | '/expert';

interface HomePageProps {
  products: Product[];
  backendOnline: boolean;
  onNavigateRoute: (route: AppRoute) => void;
}

const SERIF = { fontFamily: '"Playfair Display", Georgia, serif' };

const TEAM_MEMBERS = [
  {
    name: 'Dr. Gurpreet Gill',
    role: '(Plant Pathology & Cereal Lead)',
    bio: 'Guides AgriRent advisory with a focus on zero-rust wheat yields.',
    img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    featured: false,
  },
  {
    name: 'Olivia Hart',
    role: '(Agricultural Research Specialist)',
    bio: 'Explores crop improvement strategies and soil health telemetry.',
    img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    featured: false,
  },
  {
    name: 'Daniel Brooks',
    role: '(Smart Systems Architect)',
    bio: 'Designs intelligent agricultural dispatch & zone-matching systems.',
    img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    featured: true,
  },
  {
    name: 'Sophia Nguyen',
    role: '(Environmental Impact Advisor)',
    bio: 'Ensures every irrigation & drone plan aligns with water conservation.',
    img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
    featured: false,
  },
  {
    name: 'Rohan Kulkarni',
    role: '(Field Operations Coordinator)',
    bio: 'Connects verified machinery vendors with real-world farming zones.',
    img: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
    featured: false,
  },
];

const ARTICLES = [
  {
    category: 'Smart Agriculture',
    title: 'Farming Supports Sustainable',
    summary: 'Smart farming enables agricultural operations to grow efficiently by using live zone data.',
    img: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80',
  },
  {
    category: 'Agricultural Technology',
    title: 'Role of Technology in Agriculture',
    summary: 'Technology plays a crucial role in modern agriculture by helping farmers monitor sprays.',
    img: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=600&q=80',
  },
  {
    category: 'Sustainability',
    title: 'Building a Greener Future',
    summary: 'Sustainable farming focuses on protecting natural resources while boosting crop yield.',
    img: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=600&q=80',
  },
  {
    category: 'Precision Telemetry',
    title: 'Data Driven Crop Advisory',
    summary: 'Data-driven soil testing helps farmers understand NPK deficiencies before sowing.',
    img: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=600&q=80',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  products,
  backendOnline,
  onNavigateRoute,
}) => {
  const [footerQuery, setFooterQuery] = useState('');

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F7F9F5] text-[#173322] flex flex-col">
      {/* HERO SECTION */}
      <section className="relative min-h-[760px] flex flex-col justify-between overflow-hidden rounded-b-[32px] bg-[#163826] text-white">
        {/* Background Paddy Field */}
        <img
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1800&q=80"
          alt="Lush green agricultural field"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E2619]/70 via-[#163826]/45 to-[#0E2619]/85" />

        {/* Top Floating Pill Navbar */}
        <div className="relative z-20 max-w-[1400px] mx-auto w-full px-4 md:px-8 pt-5">
          <nav className="bg-white/15 backdrop-blur-md border border-white/20 rounded-full px-3 py-2 flex items-center justify-between gap-4 shadow-lg">
            <div className="flex items-center gap-3">
              <button
                onClick={() => onNavigateRoute('/login')}
                className="w-9 h-9 rounded-full bg-[#B9F040] text-[#163826] flex items-center justify-center hover:brightness-95 cursor-pointer"
                title="Open Portals"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5 font-bold text-base tracking-tight" style={SERIF}>
                <span>AgriRent</span>
                <Sprout className="w-4 h-4 text-[#B9F040]" />
              </div>
            </div>

            <div className="hidden md:flex flex-1 max-w-2xl items-center justify-between px-8 text-xs font-medium text-white/90">
              <button onClick={() => scrollToSection('about')} className="hover:text-[#B9F040] cursor-pointer">
                Home
              </button>
              <button onClick={() => scrollToSection('about')} className="hover:text-[#B9F040] cursor-pointer">
                Greenzone
              </button>
              <button onClick={() => scrollToSection('services')} className="hover:text-[#B9F040] cursor-pointer">
                Service
              </button>
              <button onClick={() => scrollToSection('footer')} className="hover:text-[#B9F040] cursor-pointer">
                Contact Us
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigateRoute('/login')}
                title="Farmer / Vendor Login"
                className="p-2 rounded-full hover:bg-white/15 text-white cursor-pointer"
              >
                <User className="w-4 h-4" />
              </button>
              <button
                onClick={() => scrollToSection('services')}
                title="Browse Services"
                className="p-2 rounded-full hover:bg-white/15 text-white cursor-pointer hidden sm:flex"
              >
                <Search className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigateRoute('/login')}
                className="bg-[#B9F040] hover:bg-[#ace62f] text-[#163826] text-xs font-bold px-4 py-2 rounded-full flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Login / Portals
              </button>
            </div>
          </nav>
        </div>

        {/* Hero Center Headline */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center pt-12 pb-6 space-y-5">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-[#D9FA96]">
            <span className={`w-2 h-2 rounded-full ${backendOnline ? 'bg-[#B9F040]' : 'bg-amber-300'}`} />
            {backendOnline ? 'Spring Boot Real-Time API Connected' : 'Real-Time Multi-Portal Sync Active'}
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold leading-[1.1] tracking-tight" style={SERIF}>
            Smart Agricultural Solutions <span className="italic font-normal">For</span>
            <br />
            <span className="italic font-normal">Sustainable</span> Farming
          </h1>

          <p className="max-w-xl mx-auto text-xs sm:text-sm text-white/85 leading-relaxed">
            We deliver intelligent agricultural machinery rentals, zone-matched vendors, live weather &amp; soil
            advisory, and an AI agronomy co-pilot to help farms grow efficiently.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              onClick={() => onNavigateRoute('/login')}
              className="px-6 py-2.5 rounded-full bg-[#B9F040] hover:bg-[#ace62f] text-[#163826] text-xs sm:text-sm font-bold shadow-md cursor-pointer"
            >
              Get Started Now
            </button>
            <button
              onClick={() => onNavigateRoute('/vendor')}
              className="px-6 py-2.5 rounded-full bg-white hover:bg-slate-100 text-[#163826] text-xs sm:text-sm font-bold shadow-md cursor-pointer"
            >
              Vendor Direct Access
            </button>
            <button
              onClick={() => onNavigateRoute('/login')}
              className="w-10 h-10 rounded-full bg-[#B9F040] hover:bg-[#ace62f] text-[#163826] flex items-center justify-center shadow-md cursor-pointer"
              title="Sign In"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Floating Avatar Pill + Bottom 3 Showcase Cards */}
        <div className="relative z-10 max-w-6xl mx-auto w-full px-4 pb-0 space-y-4">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/20 rounded-full px-2.5 py-1.5">
              <div className="flex -space-x-2">
                {TEAM_MEMBERS.slice(0, 4).map((m) => (
                  <img
                    key={m.name}
                    src={m.img}
                    alt={m.name}
                    className="w-7 h-7 rounded-full object-cover border-2 border-[#163826]"
                  />
                ))}
              </div>
              <span className="w-7 h-7 rounded-full bg-[#B9F040] text-[#163826] flex items-center justify-center">
                <Plus className="w-3.5 h-3.5" />
              </span>
              <span className="text-xs font-bold pr-1">20k+</span>
            </div>

            <button
              onClick={() => scrollToSection('about')}
              className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center hover:bg-white/25 cursor-pointer"
              title="Scroll Down"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* 3 Cards Row */}
          <div id="services" className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end pb-8">
            {/* Left Equipment Card */}
            <div
              onClick={() => onNavigateRoute('/login')}
              className="md:col-span-4 bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl p-3 cursor-pointer hover:bg-white/20 transition"
            >
              <div className="relative rounded-xl overflow-hidden h-36">
                <img
                  src="https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=600&q=80"
                  alt="Tractor & Tiller"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white text-[#163826] flex items-center justify-center shadow">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-center justify-between pt-3 px-1 text-xs">
                <span className="font-semibold text-white">MECH9 - Hand Tractor &amp; Drone</span>
                <span className="underline text-white/90 flex items-center gap-1">
                  Learn More <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Center Lime Card */}
            <div
              onClick={() => onNavigateRoute('/login')}
              className="md:col-span-4 bg-[#B9F040] text-[#163826] rounded-2xl p-6 text-center shadow-xl cursor-pointer hover:brightness-95 transition flex flex-col justify-center min-h-[190px]"
            >
              <div className="text-4xl font-semibold" style={SERIF}>
                100+ Plan
              </div>
              <p className="text-xs text-[#163826]/80 mt-2 max-w-[220px] mx-auto leading-relaxed">
                Powering over {products.length} core rental services &amp; 100+ zone farming plans for diverse needs.
              </p>
            </div>

            {/* Right Equipment Card */}
            <div
              onClick={() => onNavigateRoute('/login')}
              className="md:col-span-4 bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl p-3 cursor-pointer hover:bg-white/20 transition"
            >
              <div className="relative rounded-xl overflow-hidden h-36">
                <img
                  src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=600&q=80"
                  alt="Combine Harvester"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white text-[#163826] flex items-center justify-center shadow">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-center justify-between pt-3 px-1 text-xs">
                <span className="font-semibold text-white">GYX1 - Rice &amp; Wheat Harvester</span>
                <span className="underline text-white/90 flex items-center gap-1">
                  Learn More <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </div>

          {/* Scroll Down Notch */}
          <div className="flex justify-center">
            <button
              onClick={() => scrollToSection('about')}
              className="bg-[#F7F9F5] rounded-t-2xl px-6 pt-2.5 pb-2 cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 bg-[#B9F040] text-[#163826] text-xs font-bold px-4 py-1.5 rounded-full">
                Scroll Down <ChevronDown className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 2: REDEFINING RESERVATION */}
      <section id="about" className="max-w-6xl mx-auto w-full px-4 py-16 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden shadow-md h-[360px]">
              <img
                src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80"
                alt="Green agricultural farmland"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-full px-3.5 py-1 text-xs font-semibold shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B9F040]" />
              <span style={SERIF}>AgriRent</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#B9F040]" />
            </span>

            <h2 className="text-3xl md:text-4xl font-semibold leading-tight" style={SERIF}>
              Redefining Reservation
              <br />
              <span className="italic font-normal text-slate-400">Through Green Principles</span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-xl">
              We design every booking, vendor dispatch, and agronomy workflow with sustainability in mind —
              connecting farmers to nearby equipment in their agro-climatic zone while cutting idle fuel,
              optimizing spray windows, and preserving soil health.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => onNavigateRoute('/login')}
                className="text-xs font-bold text-[#173322] border-b-2 border-[#173322] pb-0.5 inline-flex items-center gap-1.5 hover:text-[#5A8F1B] cursor-pointer"
              >
                Login as Farmer or Vendor <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onNavigateRoute('/admin/auth')}
                className="text-xs font-semibold text-slate-500 hover:text-[#173322] cursor-pointer"
              >
                Admin Console →
              </button>
            </div>

            {/* Lime Stats Bar */}
            <div className="bg-[#B9F040] rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-[#163826] shadow-sm">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-semibold" style={SERIF}>95%</span>
                  <span className="text-[11px] font-medium leading-tight">Efficient<br />Rate</span>
                </div>
                <div className="text-xs font-bold mt-1">Crop Accuracy</div>
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-semibold" style={SERIF}>24/7</span>
                  <span className="text-[11px] font-medium leading-tight">Live Order<br />Tracking</span>
                </div>
                <div className="text-xs font-bold mt-1">Real-Time Insight</div>
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-semibold" style={SERIF}>40%</span>
                  <span className="text-[11px] font-medium leading-tight">Water<br />Saved</span>
                </div>
                <div className="text-xs font-bold mt-1">Irrigation System</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: MEET THE BEST TEAM */}
      <section className="max-w-6xl mx-auto w-full px-4 py-12 space-y-8">
        <div className="text-center space-y-3">
          <span className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-full px-3.5 py-1 text-xs font-semibold shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B9F040]" />
            <span style={SERIF}>AgriRent</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#B9F040]" />
          </span>
          <h2 className="text-3xl md:text-4xl font-semibold" style={SERIF}>
            Meet the AgriRent <span className="italic font-normal text-slate-400">Best Team</span>
          </h2>
          <p className="text-xs text-slate-500 max-w-lg mx-auto leading-relaxed">
            Verified Agri-Experts, systems architects, and zone coordinators driving sustainable agricultural
            innovation and real-time farmer support.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          {TEAM_MEMBERS.map((member) => (
            <div
              key={member.name}
              className={`bg-white rounded-2xl border p-3.5 transition ${
                member.featured
                  ? 'border-[#B9F040] shadow-md lg:-translate-y-2'
                  : 'border-slate-200/80 shadow-xs'
              }`}
            >
              <div className="mb-2">
                <div className="text-sm font-bold text-[#173322]" style={SERIF}>
                  {member.name}
                </div>
                <div className="text-[10px] text-slate-400 truncate">{member.role}</div>
              </div>
              <div className="rounded-xl overflow-hidden h-40 mb-2.5 bg-slate-100">
                <img src={member.img} alt={member.name} className="w-full h-full object-cover" />
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed mb-3 min-h-[34px]">
                {member.bio}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigateRoute('/expert/auth')}
                  className={`flex-1 py-1.5 rounded-full text-[11px] font-bold cursor-pointer ${
                    member.featured
                      ? 'bg-[#B9F040] text-[#163826]'
                      : 'bg-slate-100 hover:bg-slate-200 text-[#173322]'
                  }`}
                >
                  View Profile
                </button>
                <button
                  onClick={() => onNavigateRoute('/login')}
                  className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer ${
                    member.featured
                      ? 'bg-slate-100 text-slate-700'
                      : 'bg-[#B9F040] text-[#163826]'
                  }`}
                  title="Portal Access"
                >
                  <User className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: LATEST ARTICLES / BLOG */}
      <section className="max-w-6xl mx-auto w-full px-4 py-12 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={() => onNavigateRoute('/login')}
            className="px-5 py-2 rounded-full bg-[#B9F040] hover:bg-[#ace62f] text-[#163826] text-xs font-bold cursor-pointer"
          >
            Show More Article
          </button>
          <div className="text-right">
            <span className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-full px-3 py-0.5 text-[11px] font-semibold mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B9F040]" />
              <span style={SERIF}>AgriRent</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#B9F040]" />
            </span>
            <h2 className="text-2xl md:text-3xl font-semibold" style={SERIF}>
              Our Latest Best <span className="italic font-normal text-slate-400">Article / Blog</span>
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ARTICLES.map((art) => (
            <article
              key={art.title}
              onClick={() => onNavigateRoute('/login')}
              className="bg-white rounded-2xl border border-slate-200/80 p-3 shadow-xs hover:shadow-md transition cursor-pointer space-y-2.5"
            >
              <div className="rounded-xl overflow-hidden h-36 bg-slate-100">
                <img src={art.img} alt={art.title} className="w-full h-full object-cover" />
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <span className="w-2 h-2 rounded-full bg-[#B9F040]" />
                {art.category}
              </div>
              <h3 className="text-base font-semibold text-[#173322]" style={SERIF}>
                {art.title}
              </h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">{art.summary}</p>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 5: DARK GREEN FOOTER */}
      <footer id="footer" className="bg-[#183926] text-white mt-8">
        <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-2xl md:text-3xl font-semibold leading-snug" style={SERIF}>
              Have Questions Or Want
              <br />
              <span className="italic font-normal text-[#D9FA96]">To Have Some Chat?</span>
            </h2>
            <p className="text-xs text-white/75 max-w-sm leading-relaxed">
              AgriRent connects farmers, machinery vendors, and verified Agri-Experts on one transparent,
              real-time platform.
            </p>
            <div className="flex items-center gap-2 max-w-sm">
              <div className="flex-1 flex items-center bg-white rounded-full px-3.5 py-2 text-slate-800">
                <Search className="w-3.5 h-3.5 text-slate-400 mr-2" />
                <input
                  type="text"
                  value={footerQuery}
                  onChange={(e) => setFooterQuery(e.target.value)}
                  placeholder="Ask AI or search services..."
                  className="w-full bg-transparent text-xs focus:outline-none"
                />
              </div>
              <button
                onClick={() => onNavigateRoute('/login')}
                className="w-9 h-9 rounded-full bg-[#B9F040] text-[#163826] flex items-center justify-center shrink-0 cursor-pointer"
                title="Open Portals"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs">
            <div className="space-y-2.5">
              <div className="font-bold text-white">Information</div>
              <div className="text-white/70 leading-relaxed">
                Ludhiana Central Zone,
                <br />
                Punjab 142026, India
              </div>
              <div className="text-white/70">+91 98765-43210</div>
              <div className="text-white/70">support@agrirent.in</div>
            </div>

            <div className="space-y-2">
              <div className="font-bold text-white">Portals</div>
              <button onClick={() => onNavigateRoute('/login')} className="block text-white/70 hover:text-[#B9F040] cursor-pointer">
                Farmer / Vendor Login
              </button>
              <button onClick={() => onNavigateRoute('/vendor')} className="block text-white/70 hover:text-[#B9F040] cursor-pointer">
                Vendor Direct Portal
              </button>
              <button onClick={() => onNavigateRoute('/admin/auth')} className="block text-white/70 hover:text-[#B9F040] cursor-pointer">
                Admin Console
              </button>
              <button onClick={() => onNavigateRoute('/expert/auth')} className="block text-white/70 hover:text-[#B9F040] cursor-pointer">
                Agri-Expert Desk
              </button>
            </div>

            <div className="space-y-2">
              <div className="font-bold text-white">What We Do</div>
              <div className="text-white/70">Drone Spraying</div>
              <div className="text-white/70">Tractor &amp; Harvester</div>
              <div className="text-white/70">Soil Testing</div>
              <div className="text-white/70">AI Advisory</div>
            </div>

            <div className="space-y-2">
              <div className="font-bold text-white">Resources</div>
              <div className="text-white/70">Community Forum</div>
              <div className="text-white/70">Weather Alerts</div>
              <div className="text-white/70">System Status</div>
              <div className="text-white/70">Terms of Service</div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/15">
          <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/60">
            <div className="flex gap-4">
              <span>Privacy Policy</span>
              <span>Terms of Use</span>
            </div>
            <div>© 2026 AgriRent Platform. All rights reserved.</div>
          </div>
        </div>
      </footer>
    </div>
  );
};
