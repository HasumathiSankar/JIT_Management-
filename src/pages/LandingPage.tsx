import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Compass,
  ExternalLink,
  Home,
  Lightbulb,
  ShieldCheck,
  Target,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { getPostLoginPath } from '../services/authorizationService';
import { JIT_ASSETS } from '../constants/assets';

export function LandingPage() {
  const { user } = useApp();
  const dashboardPath = user ? getPostLoginPath(user) : '/admin/login';

  return (
    <div className="min-h-screen bg-[#FFFDF5] text-[#0B1F3D] flex flex-col">
      {/* Top Bar Contract: 3 zones, gap-8, single-line controls */}
      <header className="sticky top-0 z-30 bg-[#FFFDF5]/95 backdrop-blur-sm border-b border-[#102C54]/10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <Link to="/" className="shrink-0 whitespace-nowrap">
            <BrandLogo variant="dark" size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#102C54]/80">
            <a
              href="#about-jansons"
              className="hover:text-[#0B1F3D] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
            >
              About Jansons
            </a>
            <Link
              to="/admin/login"
              className="hover:text-[#0B1F3D] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
            >
              College Admin
            </Link>
            <Link
              to="/boys-hostel/login"
              className="hover:text-[#0B1F3D] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
            >
              Boys Hostel
            </Link>
            <Link
              to="/girls-hostel/login"
              className="hover:text-[#0B1F3D] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
            >
              Girls Hostel
            </Link>
          </nav>

          {user ? (
            <Link
              to={dashboardPath}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#102C54] text-[#FFFDF5] text-sm font-medium hover:bg-[#0B1F3D] transition-colors whitespace-nowrap shrink-0"
            >
              Open Dashboard
            </Link>
          ) : (
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#102C54] text-[#FFFDF5] text-sm font-medium hover:bg-[#0B1F3D] transition-colors whitespace-nowrap shrink-0"
            >
              Admin Login
            </Link>
          )}
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 lg:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#741B35]">
                Jansons Institute of Technology · Coimbatore
              </p>
              <h1 className="mt-4 font-display font-semibold text-[#0B1F3D] text-[clamp(2.5rem,4.4vw,3.85rem)] leading-[1.08] tracking-tight balance-text">
                JIT Management
              </h1>
              <p className="mt-4 text-lg font-medium text-[#102C54] leading-snug max-w-md">
                Integrated College Administration and Hostel Complaint Management System
              </p>
              <p className="mt-5 text-[15px] leading-relaxed text-[#0B1F3D]/75 max-w-md">
                One structured institutional portal for submitting, classifying, tracking, and
                resolving facility complaints across academic blocks, laboratories, halls, and
                separate boys&rsquo; and girls&rsquo; residences.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#portals"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#741B35] text-[#FFFDF5] text-sm font-semibold hover:bg-[#561226] transition-colors whitespace-nowrap"
                >
                  Select Management Portal
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#about-jansons"
                  className="text-sm font-medium text-[#102C54] hover:text-[#741B35] underline underline-offset-4 transition-colors whitespace-nowrap"
                >
                  About Jansons
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col">
              <div className="relative flex-1 overflow-hidden rounded-lg border border-[#102C54]/12 bg-[#F5F1E3] aspect-[16/10] lg:aspect-auto lg:min-h-[410px]">
                <SafeImage
                  src={JIT_ASSETS.campus}
                  alt="Jansons Institute of Technology main campus building in Coimbatore"
                  fallbackTitle="Jansons Institute of Technology Campus"
                  className="w-full h-full object-cover object-center"
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B1F3D]/80 via-[#0B1F3D]/30 to-transparent"
                  aria-hidden="true"
                />
                <p className="absolute bottom-3 left-4 right-4 text-xs text-[#FFFDF5]/95 font-medium">
                  Jansons Institute of Technology · Main Campus, Karumathampatti, Coimbatore
                </p>
              </div>
            </div>
          </div>

          {/* Three Separate Management Portals Entry Cards */}
          <div id="portals" className="mt-14 pt-10 border-t border-[#102C54]/12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
              <div>
                <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#741B35]">
                  Dedicated Login Portals
                </p>
                <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3D]">
                  Choose Your Management Portal
                </h2>
              </div>
              <p className="text-xs text-[#0B1F3D]/65">
                Each portal enforces separate role-based authentication and isolated records.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Link
                to="/admin/login"
                className="group bg-[#FFFDF5] border border-[#102C54]/15 rounded-lg p-6 hover:border-[#102C54]/45 hover:bg-[#F5F1E3]/60 transition-all flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-[#B68A2B]">Portal 01</span>
                    <Building2 className="h-5 w-5 text-[#102C54]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold text-[#0B1F3D] group-hover:text-[#102C54]">
                    College Administration
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#0B1F3D]/72">
                    Overall college and hostel administration oversight, academic estates, user
                    accounts, analytics, and consolidated reports.
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#102C54] group-hover:text-[#741B35]">
                  College Admin Login
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>

              <Link
                to="/boys-hostel/login"
                className="group bg-[#FFFDF5] border border-[#102C54]/15 rounded-lg p-6 hover:border-[#102C54]/45 hover:bg-[#F5F1E3]/60 transition-all flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-[#B68A2B]">Portal 02</span>
                    <Home className="h-5 w-5 text-[#102C54]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold text-[#0B1F3D] group-hover:text-[#102C54]">
                    Boys Hostel Management
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#0B1F3D]/72">
                    Dedicated login for Boys Hostel Admin, Boys Warden, and Boys Hostel Residents
                    with Mess Management and Room Management selection.
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#102C54] group-hover:text-[#741B35]">
                  Boys Hostel Login
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>

              <Link
                to="/girls-hostel/login"
                className="group bg-[#FFFDF5] border border-[#102C54]/15 rounded-lg p-6 hover:border-[#741B35]/45 hover:bg-[#F5F1E3]/60 transition-all flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-[#B68A2B]">Portal 03</span>
                    <Home className="h-5 w-5 text-[#741B35]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold text-[#0B1F3D] group-hover:text-[#741B35]">
                    Girls Hostel Management
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#0B1F3D]/72">
                    Dedicated login for Girls Hostel Admin, Girls Warden, and Girls Hostel Residents
                    with segregated Mess Management and Room Management.
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#741B35] group-hover:text-[#561226]">
                  Girls Hostel Login
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* About the Platform */}
        <section id="about" className="bg-[#F5F1E3]/70 border-y border-[#102C54]/10 py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#741B35]">
                About the platform
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold text-[#0B1F3D] leading-tight balance-text">
                Built for calm, accountable campus stewardship
              </h2>
            </div>
            <div className="lg:col-span-8 space-y-5 text-[15px] leading-relaxed text-[#0B1F3D]/80 max-w-2xl">
              <p>
                JIT Management replaces scattered paper registers and informal messages with a
                centralized institutional complaint ledger tailored for Jansons Institute of
                Technology, Coimbatore. Students submit clear facility reports with department,
                floor, and room details, and receive direct updates when wardens or administrators
                review and resolve each case.
              </p>
              <p>
                Administrators and wardens work strictly inside their authorized portal—ensuring
                confidentiality between boys&rsquo; and girls&rsquo; residences and separating mess
                and room workflows—while College Administration retains consolidated institutional
                oversight, trend analytics, and exportable reports.
              </p>
            </div>
          </div>
        </section>

        {/* Campus Divisions */}
        <section className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#741B35]">
              Campus Divisions
            </p>
            <h2 className="mt-3 font-display text-3xl lg:text-4xl font-semibold text-[#0B1F3D] balance-text">
              Clear operational boundaries across academic and residential life
            </h2>
          </div>

          <div className="mt-12 space-y-16">
            {/* College Administration with Uploaded Classroom Photograph */}
            <article id="college-admin" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6">
                <div className="aspect-[16/10] overflow-hidden rounded-lg border border-[#102C54]/12 bg-[#F5F1E3]">
                  <SafeImage
                    src={JIT_ASSETS.classroom}
                    alt="Jansons Institute of Technology classroom"
                    fallbackTitle="JIT Classroom"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <p className="mt-2 font-serif italic text-xs text-[#0B1F3D]/60">
                  Fig. 1 — Classroom facility at Jansons Institute of Technology.
                </p>
              </div>
              <div className="lg:col-span-6 space-y-4">
                <p className="font-mono text-xs text-[#B68A2B]">Division 01</p>
                <h3 className="font-display text-2xl lg:text-3xl font-semibold text-[#0B1F3D]">
                  College Administration
                </h3>
                <p className="text-[15px] leading-relaxed text-[#0B1F3D]/78">
                  Dedicated to teaching, event, and research spaces alongside overall college-level
                  oversight of boys&rsquo; and girls&rsquo; hostel management.
                </p>
                <div className="pt-3 border-t border-[#102C54]/10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#0B1F3D]/80">
                  <div>
                    <p className="font-semibold text-[#102C54]">Classrooms</p>
                    <p className="mt-1 text-[#0B1F3D]/65">Projectors, smart boards, fans, lighting, seating.</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#102C54]">Halls</p>
                    <p className="mt-1 text-[#0B1F3D]/65">Sound systems, AC, stage upkeep, acoustics.</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#102C54]">Laboratories</p>
                    <p className="mt-1 text-[#0B1F3D]/65">Equipment, computers, software, safety hazards.</p>
                  </div>
                </div>
                <div className="pt-2">
                  <Link
                    to="/admin/login"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#102C54] text-[#FFFDF5] text-xs font-semibold hover:bg-[#0B1F3D] transition-colors"
                  >
                    Open College Administration Login
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>

            {/* Hostel & Dining Divisions with Uploaded Mess Photograph */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pt-8 border-t border-[#102C54]/10">
              <div className="lg:col-span-6 lg:order-2">
                <div className="aspect-[4/3] overflow-hidden rounded-lg border border-[#102C54]/12 bg-[#F5F1E3]">
                  <SafeImage
                    src={JIT_ASSETS.mess}
                    alt="Jansons Institute of Technology hostel dining hall and mess"
                    fallbackTitle="JIT Mess & Dining Hall"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <p className="mt-2 font-serif italic text-xs text-[#0B1F3D]/60">
                  Fig. 2 — Dining hall and mess facility at Jansons Institute of Technology.
                </p>
              </div>

              <div className="lg:col-span-6 lg:order-1 space-y-10">
                <article id="boys-hostel" className="space-y-3">
                  <p className="font-mono text-xs text-[#B68A2B]">Division 02</p>
                  <h3 className="font-display text-2xl lg:text-3xl font-semibold text-[#0B1F3D]">
                    Boys&rsquo; Hostel Management
                  </h3>
                  <p className="text-[15px] leading-relaxed text-[#0B1F3D]/78">
                    An isolated portal for Boys Hostel Administrators, Wardens, and Residents with
                    direct pre-dashboard selection between Mess Management and Boys Hostel Rooms.
                  </p>
                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#0B1F3D]/80">
                    <div>
                      <p className="font-semibold text-[#102C54]">Mess Management</p>
                      <p className="mt-1 text-[#0B1F3D]/65">Food quality, hygiene, drinking water, dining cleanliness, pests.</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#102C54]">Boys Hostel Rooms</p>
                      <p className="mt-1 text-[#0B1F3D]/65">Floor &amp; room allocation, maintenance, electricals, plumbing, Wi-Fi.</p>
                    </div>
                  </div>
                  <div className="pt-2">
                    <Link
                      to="/boys-hostel/login"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#102C54] text-[#FFFDF5] text-xs font-semibold hover:bg-[#0B1F3D] transition-colors"
                    >
                      Open Boys Hostel Login
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>

                <article id="girls-hostel" className="space-y-3 pt-8 border-t border-[#102C54]/10">
                  <p className="font-mono text-xs text-[#B68A2B]">Division 03</p>
                  <h3 className="font-display text-2xl lg:text-3xl font-semibold text-[#0B1F3D]">
                    Girls&rsquo; Hostel Management
                  </h3>
                  <p className="text-[15px] leading-relaxed text-[#0B1F3D]/78">
                    Completely segregated workspace for Girls Hostel Administrators, Wardens, and
                    Residents with Mess Management and Girls Hostel Rooms selection immediately
                    after sign-in.
                  </p>
                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#0B1F3D]/80">
                    <div>
                      <p className="font-semibold text-[#102C54]">Mess Management</p>
                      <p className="mt-1 text-[#0B1F3D]/65">Quality, quantity, hygiene, serving standards, safe drinking water.</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#102C54]">Girls Hostel Rooms</p>
                      <p className="mt-1 text-[#0B1F3D]/65">Floor &amp; room allocation, lighting, fans, bathrooms, Wi-Fi connectivity.</p>
                    </div>
                  </div>
                  <div className="pt-2">
                    <Link
                      to="/girls-hostel/login"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#741B35] text-[#FFFDF5] text-xs font-semibold hover:bg-[#561226] transition-colors"
                    >
                      Open Girls Hostel Login
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* About Jansons Institute of Technology — Authentic Institutional Section (sourced from jit.ac.in) */}
        <section id="about-jansons" className="bg-[#102C54] text-[#FFFDF5] py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-14">
            {/* Institutional Introduction */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-5">
                <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#E8CA82]">
                  About Jansons Institute of Technology
                </p>
                <h2 className="font-display text-3xl lg:text-4xl font-semibold text-[#FFFDF5] leading-tight balance-text">
                  Holistic technical education shaped for real-world engineering
                </h2>
                <p className="text-[15px] leading-relaxed text-[#FFFDF5]/85">
                  Established in 2009 by the Jansons Foundation, Jansons Institute of Technology
                  (JIT) is a private autonomous engineering college situated at Karumathampatti,
                  Coimbatore, along the Coimbatore&ndash;Chennai National Highway.
                </p>
                <p className="text-sm leading-relaxed text-[#FFFDF5]/78">
                  Approved by AICTE, affiliated with Anna University, and accredited by NAAC with
                  an &lsquo;A&rsquo; Grade, JIT nurtures ethical, industry-ready engineers through
                  value-based education, hands-on laboratories, industry-backed Centres of
                  Excellence, and a supportive residential campus.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-6 text-xs text-[#E8CA82]">
                  <span className="inline-flex items-center gap-1.5">
                    <Award className="h-4 w-4" aria-hidden="true" />
                    NAAC &lsquo;A&rsquo; Grade Accredited
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    AICTE Approved · Autonomous
                  </span>
                  <a
                    href="https://jit.ac.in/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#FFFDF5] underline underline-offset-4 hover:text-[#E8CA82] transition-colors"
                  >
                    Visit Official Website (jit.ac.in)
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-2 gap-4">
                <div className="col-span-2 aspect-[16/9] rounded-lg overflow-hidden border border-[#FFFDF5]/15 bg-[#0B1F3D]">
                  <SafeImage
                    src={JIT_ASSETS.campus}
                    alt="Jansons Institute of Technology main academic complex"
                    fallbackTitle="JIT Campus"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="aspect-[16/10] rounded-lg overflow-hidden border border-[#FFFDF5]/15 bg-[#0B1F3D]">
                  <SafeImage
                    src={JIT_ASSETS.classroom}
                    alt="JIT lecture hall and classroom infrastructure"
                    fallbackTitle="JIT Classroom"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="aspect-[16/10] rounded-lg overflow-hidden border border-[#FFFDF5]/15 bg-[#0B1F3D]">
                  <SafeImage
                    src={JIT_ASSETS.mess}
                    alt="JIT campus dining hall and residential mess"
                    fallbackTitle="JIT Dining Hall"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </div>

            {/* Vision & Mission */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              <div className="bg-[#0B1F3D]/80 border border-[#E8CA82]/25 rounded-lg p-7 space-y-3">
                <div className="flex items-center gap-2.5 text-[#E8CA82]">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                  <h3 className="font-display text-xl font-semibold text-[#FFFDF5]">Our Vision</h3>
                </div>
                <p className="text-[15px] leading-relaxed text-[#FFFDF5]/88 italic font-serif">
                  &ldquo;To germinate and develop a unique brand of Engineers who will be change
                  agents in the field of Technology.&rdquo;
                </p>
              </div>

              <div className="bg-[#0B1F3D]/80 border border-[#E8CA82]/25 rounded-lg p-7 space-y-3">
                <div className="flex items-center gap-2.5 text-[#E8CA82]">
                  <Target className="h-5 w-5" aria-hidden="true" />
                  <h3 className="font-display text-xl font-semibold text-[#FFFDF5]">Our Mission</h3>
                </div>
                <ul className="space-y-2 text-sm leading-relaxed text-[#FFFDF5]/85">
                  <li>1. To impart quality value-based Technical Education.</li>
                  <li>2. To prepare and strengthen young minds for their future prospects.</li>
                  <li>3. To inculcate ethical standards and a passion towards sustainable development.</li>
                </ul>
              </div>
            </div>

            {/* Facilities, Departments & Student Development Highlights */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-6 border-t border-[#FFFDF5]/15">
              <div className="space-y-2.5">
                <BookOpen className="h-5 w-5 text-[#E8CA82]" aria-hidden="true" />
                <h3 className="text-base font-semibold text-[#FFFDF5]">Academic Programs</h3>
                <p className="text-sm leading-relaxed text-[#FFFDF5]/78">
                  Undergraduate programs in AI &amp; Data Science, CSBS, CSE, ECE, Mechanical, and
                  Civil Engineering; Postgraduate programs in CSE (AI &amp; ML), VLSI Design &amp;
                  Embedded Systems, and CAD; supported by Science &amp; Humanities.
                </p>
              </div>

              <div className="space-y-2.5">
                <Lightbulb className="h-5 w-5 text-[#E8CA82]" aria-hidden="true" />
                <h3 className="text-base font-semibold text-[#FFFDF5]">Centres of Excellence</h3>
                <p className="text-sm leading-relaxed text-[#FFFDF5]/78">
                  Industry-collaborative spaces including the JIT&ndash;ELGI Digital Innovation Dojo
                  for smart manufacturing and the JIT&ndash;SmartDV R&amp;D Centre for VLSI and
                  semiconductor design.
                </p>
              </div>

              <div className="space-y-2.5">
                <Building2 className="h-5 w-5 text-[#E8CA82]" aria-hidden="true" />
                <h3 className="text-base font-semibold text-[#FFFDF5]">Academic Infrastructure</h3>
                <p className="text-sm leading-relaxed text-[#FFFDF5]/78">
                  Well-ventilated lecture halls, seminar halls, modern departmental laboratories,
                  central library with digital resources, and computer centres with high-speed
                  internet connectivity.
                </p>
              </div>

              <div className="space-y-2.5">
                <Home className="h-5 w-5 text-[#E8CA82]" aria-hidden="true" />
                <h3 className="text-base font-semibold text-[#FFFDF5]">Boys&rsquo; &amp; Girls&rsquo; Hostels</h3>
                <p className="text-sm leading-relaxed text-[#FFFDF5]/78">
                  Separate residential accommodations for boys and girls equipped with
                  round-the-clock water, electricity, generator backup, Wi-Fi access, and 24&times;7
                  campus security.
                </p>
              </div>

              <div className="space-y-2.5">
                <UtensilsCrossed className="h-5 w-5 text-[#E8CA82]" aria-hidden="true" />
                <h3 className="text-base font-semibold text-[#FFFDF5]">Dining &amp; Campus Utilities</h3>
                <p className="text-sm leading-relaxed text-[#FFFDF5]/78">
                  Hygienic mess and cafeteria dining spaces, bus transport routes connecting
                  Coimbatore and surrounding regions, on-campus banking/ATM services, and
                  stationery support.
                </p>
              </div>

              <div className="space-y-2.5">
                <Users className="h-5 w-5 text-[#E8CA82]" aria-hidden="true" />
                <h3 className="text-base font-semibold text-[#FFFDF5]">Holistic Student Development</h3>
                <p className="text-sm leading-relaxed text-[#FFFDF5]/78">
                  Outdoor grounds and indoor facilities for cricket, football, basketball,
                  volleyball, badminton, and indoor games fostering teamwork, fitness, and ethical
                  character.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#0B1F3D] text-[#FFFDF5]/80 border-t border-[#FFFDF5]/10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <BrandLogo variant="light" size="sm" />
            <p className="mt-3 text-xs leading-relaxed text-[#FFFDF5]/65 max-w-md">
              Jansons Institute of Technology, Karumathampatti, Coimbatore — Integrated College
              Administration and Hostel Complaint Management System.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs">
            <a
              href="https://jit.ac.in/"
              target="_blank"
              rel="noreferrer"
              className="text-[#E8CA82] hover:text-[#FFFDF5] underline underline-offset-4 transition-colors whitespace-nowrap"
            >
              jit.ac.in
            </a>
            <Link to="/admin/login" className="text-[#FFFDF5] hover:text-[#E8CA82] transition-colors whitespace-nowrap">
              College Admin
            </Link>
            <Link to="/boys-hostel/login" className="text-[#FFFDF5] hover:text-[#E8CA82] transition-colors whitespace-nowrap">
              Boys Hostel
            </Link>
            <Link to="/girls-hostel/login" className="text-[#FFFDF5] hover:text-[#E8CA82] transition-colors whitespace-nowrap">
              Girls Hostel
            </Link>
            <span className="text-[#FFFDF5]/50 whitespace-nowrap">
              © 2026 JIT Management
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
