import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Building2,
  ClipboardCheck,
  FileBarChart2,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { getDefaultDashboardPath } from '../services/authorizationService';
import { JIT_ASSETS } from '../constants/assets';

export function LandingPage() {
  const { user } = useApp();
  const ctaPath = user ? getDefaultDashboardPath(user.role) : '/login';
  const ctaLabel = user ? 'Open Dashboard' : 'Login';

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
              href="#about"
              className="hover:text-[#0B1F3D] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
            >
              About
            </a>
            <a
              href="#college-admin"
              className="hover:text-[#0B1F3D] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
            >
              College Admin
            </a>
            <a
              href="#boys-hostel"
              className="hover:text-[#0B1F3D] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
            >
              Boys Hostel
            </a>
            <a
              href="#girls-hostel"
              className="hover:text-[#0B1F3D] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
            >
              Girls Hostel
            </a>
          </nav>

          <Link
            to={ctaPath}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#102C54] text-[#FFFDF5] text-sm font-medium hover:bg-[#0B1F3D] transition-colors whitespace-nowrap shrink-0"
          >
            {ctaLabel}
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 lg:px-8 pt-12 pb-16 lg:pt-16 lg:pb-24">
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
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <Link
                  to={ctaPath}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#741B35] text-[#FFFDF5] text-sm font-semibold hover:bg-[#561226] transition-colors whitespace-nowrap"
                >
                  {user ? 'Go to Workspace' : 'Access Portal'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#features"
                  className="text-sm font-medium text-[#102C54] hover:text-[#741B35] underline underline-offset-4 transition-colors whitespace-nowrap"
                >
                  Explore workflows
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

          {/* Institutional Utility Strip */}
          <div className="mt-12 pt-8 border-t border-[#102C54]/12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="font-mono text-xs text-[#741B35] tabular-nums">01</p>
              <h2 className="mt-1 text-sm font-semibold text-[#0B1F3D]">Three Isolated Divisions</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#0B1F3D]/70">
                College Administration, Boys Hostel, and Girls Hostel operate on strictly separated queues.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs text-[#741B35] tabular-nums">02</p>
              <h2 className="mt-1 text-sm font-semibold text-[#0B1F3D]">Five Role Dashboards</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#0B1F3D]/70">
                Dedicated workspaces for Director, College Admin, Boys Warden, Girls Warden, and Students.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs text-[#741B35] tabular-nums">03</p>
              <h2 className="mt-1 text-sm font-semibold text-[#0B1F3D]">Rule-Based Triage</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#0B1F3D]/70">
                Automatic Critical, High, Medium, and Low priority recommendations with plain-English reasons.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs text-[#741B35] tabular-nums">04</p>
              <h2 className="mt-1 text-sm font-semibold text-[#0B1F3D]">Auditable Timelines</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#0B1F3D]/70">
                Every acknowledgment, status update, remark, and priority change records who acted and when.
              </p>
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
                Technology, Coimbatore. Students submit clear facility reports with location details
                and photographs, and receive direct updates when wardens or administrators review
                and resolve each case.
              </p>
              <p>
                Administrators and wardens work strictly inside their authorized jurisdiction—ensuring
                confidentiality between boys&rsquo; and girls&rsquo; residences and keeping academic
                maintenance queues focused—while the Director retains consolidated institutional
                oversight, trend analytics, and exportable reports.
              </p>
              <p className="text-xs text-[#0B1F3D]/60 pt-2 border-t border-[#102C54]/10">
                Institutional reference: jit.ac.in · Local browser storage prototype architected
                with repository interfaces ready for future backend and Firestore integration.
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
                  Dedicated to teaching, event, and research spaces. The College Administrator tracks
                  issues across Classroom, Hall, and Laboratory sections without access to hostel
                  records.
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
                    An isolated workspace for the Boys Hostel Warden covering mess operations and
                    residential blocks, complete with block, floor, room capacity, and student
                    allocation management.
                  </p>
                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#0B1F3D]/80">
                    <div>
                      <p className="font-semibold text-[#102C54]">Mess Problems</p>
                      <p className="mt-1 text-[#0B1F3D]/65">Food quality, hygiene, drinking water, dining cleanliness, pests.</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#102C54]">Hostel Block Problems</p>
                      <p className="mt-1 text-[#0B1F3D]/65">Water supply, electricals, plumbing, rooms, furniture, Wi-Fi.</p>
                    </div>
                  </div>
                </article>

                <article id="girls-hostel" className="space-y-3 pt-8 border-t border-[#102C54]/10">
                  <p className="font-mono text-xs text-[#B68A2B]">Division 03</p>
                  <h3 className="font-display text-2xl lg:text-3xl font-semibold text-[#0B1F3D]">
                    Girls&rsquo; Hostel Management
                  </h3>
                  <p className="text-[15px] leading-relaxed text-[#0B1F3D]/78">
                    Identical workflow depth with a completely segregated dataset for the Girls Hostel
                    Warden. Manage mess hygiene, block maintenance, resident notifications, and bed
                    allocations with complete privacy from other hostel queues.
                  </p>
                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#0B1F3D]/80">
                    <div>
                      <p className="font-semibold text-[#102C54]">Mess Problems</p>
                      <p className="mt-1 text-[#0B1F3D]/65">Quality, quantity, hygiene, serving standards, safe drinking water.</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#102C54]">Hostel Block Problems</p>
                      <p className="mt-1 text-[#0B1F3D]/65">Lighting, fans, bathrooms, doors and windows, Wi-Fi connectivity.</p>
                    </div>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* Core Platform Capabilities */}
        <section id="features" className="bg-[#102C54] text-[#FFFDF5] py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#E8CA82]">
                Platform Capabilities
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold text-[#FFFDF5] balance-text">
                Structured accountability from submission to resolution
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
              {[
                {
                  Icon: ShieldCheck,
                  title: 'Role-Based Access Control',
                  body: 'Centralized authorization restricts routes, actions, and complaint records to each user’s designated division or student account.',
                },
                {
                  Icon: SlidersHorizontal,
                  title: 'Explainable Priority Engine',
                  body: 'Local rule-based analysis inspects titles, categories, and descriptions to recommend Critical, High, Medium, or Low priority with visible reasoning.',
                },
                {
                  Icon: ClipboardCheck,
                  title: 'Full Status & Priority History',
                  body: 'Pending, Acknowledged, In Progress, Resolved, and Rejected transitions are logged with author, role, timestamp, and mandatory rejection reasons.',
                },
                {
                  Icon: Bell,
                  title: 'In-App Student Notifications',
                  body: 'Students receive persistent alerts when complaints are filed, acknowledged, commented on, updated in priority, resolved, or rejected.',
                },
                {
                  Icon: Building2,
                  title: 'Hostel Structure & Capacity',
                  body: 'Separate Boys and Girls hostel registries track blocks, floors, room capacity, occupied beds, and validated student room assignments.',
                },
                {
                  Icon: FileBarChart2,
                  title: 'Analytics, CSV & Print Reports',
                  body: 'Interactive institutional charts plus date-filtered reports supporting real CSV spreadsheet exports and clean printable summaries.',
                },
              ].map(({ Icon, title, body }) => (
                <div key={title} className="pt-5 border-t border-[#FFFDF5]/20">
                  <Icon className="h-5 w-5 text-[#E8CA82]" aria-hidden="true" />
                  <h3 className="mt-3 text-base font-semibold text-[#FFFDF5]">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#FFFDF5]/78">{body}</p>
                </div>
              ))}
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
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 text-xs">
            <a
              href="https://jit.ac.in/"
              target="_blank"
              rel="noreferrer"
              className="text-[#E8CA82] hover:text-[#FFFDF5] underline underline-offset-4 transition-colors whitespace-nowrap"
            >
              jit.ac.in
            </a>
            <Link
              to={ctaPath}
              className="text-[#FFFDF5] hover:text-[#E8CA82] transition-colors whitespace-nowrap font-medium"
            >
              {ctaLabel}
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
