import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Activity, Layers } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { DisclaimerBanner } from '@/components/ui/DisclaimerBanner';

export interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-slate-50">
      {/* Left Brand & Clinical Context Panel */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-navy-950 p-10 text-white">
        <div>
          <Link to="/" aria-label="Back to CardioTrust home">
            <BrandLogo tone="light" />
          </Link>

          <div className="mt-14 max-w-md">
            <span className="inline-flex items-center rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-300">
              Research Decision-Support Interface
            </span>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-white leading-snug">
              Explainable & Quality-Aware Cardiovascular Risk Intelligence
            </h1>
            <p className="mt-4 text-sm text-slate-300 leading-relaxed">
              Inspired by HybridTabNet-QC, CardioTrust pairs structured tabular
              clinical intake with data quality gating and transparent SHAP /
              LIME attribution workflows.
            </p>
          </div>

          <div className="mt-10 space-y-5 max-w-md">
            <div className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-teal-300">
                <ShieldCheck className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">
                  Quality-Aware Input Validation
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Flags outliers and missing biomarkers before prediction.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-teal-300">
                <Layers className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">
                  Instance-Level Explainability
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Inspect directional risk drivers via SHAP and LIME views.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-teal-300">
                <Activity className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">
                  FastAPI & PyTorch Ready
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Phase 1 runs a decoupled mock service layer in your browser.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          Prototype notice: Authentication in Phase 1 is simulated locally with
          no external database connection.
        </p>
      </div>

      {/* Right Auth Form Panel */}
      <div className="lg:col-span-7 flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link to="/">
              <BrandLogo />
            </Link>
            <Link
              to="/"
              className="text-xs font-medium text-teal-700 hover:text-teal-800"
            >
              Back to home
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-7 sm:p-8 shadow-card">
            <div className="mb-6">
              <h2 className="text-xl font-semibold tracking-tight text-navy-950">
                {title}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
            </div>

            <DisclaimerBanner
              variant="navy"
              title="Frontend Demo Authentication"
              message="No backend database is connected yet. Signing in creates a local browser demo session only."
              className="mb-6"
            />

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
