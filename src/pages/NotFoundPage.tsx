import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-teal-600 shadow-card">
        <Compass className="h-6 w-6" />
      </div>
      <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-widest text-teal-700">
        404 · Route Not Found
      </p>
      <h1 className="mt-2 text-2xl font-semibold text-navy-950">
        Page unavailable in CardioTrust
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        The requested route does not exist. Return to the public overview or the
        demo clinical dashboard.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link to="/">
          <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Landing Page
          </Button>
        </Link>
        <Link to="/app/dashboard">
          <Button>Open Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
