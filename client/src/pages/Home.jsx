import { Link } from 'react-router-dom';
import { ArrowRight, ScanFace, BarChart3, ShieldCheck, Users, FileBarChart, Sparkles } from 'lucide-react';

const features = [
  {
    icon: ScanFace,
    title: 'Real-time face recognition',
    desc: 'A live camera feed matches faces against registered records in your browser and marks attendance the moment a match is confirmed.',
  },
  {
    icon: BarChart3,
    title: 'Dashboards that update live',
    desc: "Today's attendance, weekly trends, and department breakdowns rendered as charts the moment a face is scanned.",
  },
  {
    icon: Users,
    title: 'Role-based access',
    desc: 'Admins and teachers manage users and mark attendance; students and employees see only their own record.',
  },
  {
    icon: FileBarChart,
    title: 'Exportable reports',
    desc: 'Daily, weekly, monthly, and student-wise reports, exportable straight to PDF or Excel.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure by default',
    desc: 'JWT authentication, hashed passwords, and role checks on every sensitive route.',
  },
  {
    icon: Sparkles,
    title: 'No manual roll call',
    desc: 'Cut the minutes lost to calling names or passing a sheet around — attendance marks itself as people arrive.',
  },
];

const Home = () => {
  return (
    <div className="min-h-screen bg-mist-50 text-graphite-900 dark:bg-graphite-950 dark:text-mist-50">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-scan-gradient text-graphite-950">
            <ScanFace size={17} />
          </span>
          <span className="font-display text-lg font-semibold">SmartFace AI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium hover:text-scan-blue dark:hover:text-scan-cyan transition-colors">
            Log in
          </Link>
          <Link to="/register" className="btn-primary text-sm">
            Get started
          </Link>
        </div>
      </header>

      <section className="relative mx-auto max-w-6xl overflow-hidden px-6 pb-24 pt-12 text-center">
        <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-scan-gradient opacity-20 blur-[100px]" />

        <span className="mx-auto mb-6 inline-flex items-center gap-1.5 rounded-full bg-scan-gradient-soft px-4 py-1.5 text-xs font-semibold text-scan-blue dark:text-scan-cyan">
          <Sparkles size={13} /> AI-powered attendance, marked in seconds
        </span>

        <h1 className="mx-auto max-w-3xl font-display text-4xl font-semibold leading-tight sm:text-6xl">
          Attendance that
          <span className="bg-scan-gradient bg-clip-text text-transparent"> recognizes </span>
          your people
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-graphite-900/60 dark:text-mist-50/60 sm:text-lg">
          SmartFace AI uses on-device face recognition to mark attendance instantly — with a live
          dashboard, exportable reports, and role-based access for admins, teachers, and students.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/register" className="btn-primary px-7 py-3 text-base">
            Start for free <ArrowRight size={17} />
          </Link>
          <Link to="/login" className="btn-secondary px-7 py-3 text-base">
            I already have an account
          </Link>
        </div>

        {/* Viewfinder signature graphic */}
        <div className="relative mx-auto mt-16 flex max-w-md items-center justify-center">
          <div className="relative aspect-square w-64 overflow-hidden rounded-2xl bg-graphite-900">
            <div className="absolute inset-0 bg-scan-gradient-soft" />
            <div className="absolute left-6 top-6 h-8 w-8 border-l-2 border-t-2 border-scan-cyan rounded-tl-lg" />
            <div className="absolute right-6 top-6 h-8 w-8 border-r-2 border-t-2 border-scan-cyan rounded-tr-lg" />
            <div className="absolute bottom-6 left-6 h-8 w-8 border-b-2 border-l-2 border-scan-cyan rounded-bl-lg" />
            <div className="absolute bottom-6 right-6 h-8 w-8 border-b-2 border-r-2 border-scan-cyan rounded-br-lg" />
            <div className="absolute inset-x-6 top-6 h-0.5 animate-scanline bg-scan-cyan shadow-scan-glow" />
            <div className="absolute inset-0 flex items-center justify-center">
              <ScanFace size={64} className="text-scan-cyan/70" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-center font-display text-3xl font-semibold">Everything attendance needs to be automated</h2>
        <p className="mx-auto mt-2 max-w-lg text-center text-graphite-900/60 dark:text-mist-50/60">
          Built for schools, offices, and events — anywhere a roll call wastes time.
        </p>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass rounded-2xl p-6 transition-transform hover:-translate-y-1">
              <div className="mb-4 inline-flex rounded-xl bg-scan-gradient-soft p-2.5 text-scan-blue dark:text-scan-cyan">
                <Icon size={20} />
              </div>
              <h3 className="mb-1.5 font-display text-base font-semibold">{title}</h3>
              <p className="text-sm text-graphite-900/60 dark:text-mist-50/60">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 py-16 text-center">
        <div className="glass rounded-3xl px-8 py-14">
          <h2 className="font-display text-3xl font-semibold">Set it up in minutes</h2>
          <p className="mx-auto mt-2 max-w-md text-graphite-900/60 dark:text-mist-50/60">
            Register your students or team, capture a face profile once, and attendance runs itself from there.
          </p>
          <Link to="/register" className="btn-primary mt-7 inline-flex px-7 py-3 text-base">
            Create your account <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-graphite-900/5 dark:border-white/5 py-8 text-center text-xs text-graphite-900/50 dark:text-mist-50/50">
        © {new Date().getFullYear()} SmartFace AI. Attendance, automated.
      </footer>
    </div>
  );
};

export default Home;
