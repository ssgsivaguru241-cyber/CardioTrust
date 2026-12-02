import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  BrainCircuit,
  Activity,
  Database,
  CheckCircle2,
  FileSearch,
  Layers,
  Menu,
  X,
  AlertTriangle,
  Cpu,
} from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Overview', href: '#overview' },
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#workflow' },
    { label: 'Technology', href: '#technology' },
    { label: 'Research', href: '#research' },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="CardioTrust Home">
            <BrandLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-600 hover:text-navy-950 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link to="/app/dashboard">
              <Button size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Launch Demo
              </Button>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link to="/app/dashboard" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full">Launch Demo Workspace</Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="border-b border-slate-200/70 bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Badge variant="teal" dot>
                Research Prototype · Inspired by HybridTabNet-QC
              </Badge>

              <h1 className="mt-5 text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl lg:text-[44px] lg:leading-[1.14]">
                Explainable, quality-aware cardiovascular risk assessment.
              </h1>

              <p className="mt-5 text-base text-slate-600 leading-relaxed sm:text-lg">
                CardioTrust is an AI-driven clinical decision-support interface
                designed to pair tabular deep learning with automated input
                quality checks and transparent feature-level explanations.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link to="/app/dashboard">
                  <Button
                    size="lg"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Open Interactive Demo
                  </Button>
                </Link>
                <Link to="/app/assessments/new">
                  <Button variant="outline" size="lg">
                    Try Risk Intake Form
                  </Button>
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  SHAP & LIME Explainability UI
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  Adaptable Dataset Schema
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  FastAPI Integration Ready
                </span>
              </div>
            </div>

            {/* Interactive Preview Card (Explicitly labeled as Demo Preview) */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-card">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Interface Preview · Mock Output
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-navy-950">
                      Case CT-2026-0148 (Simulated)
                    </p>
                  </div>
                  <Badge variant="warning">Demo Data Only</Badge>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5">
                    <p className="text-[11px] font-medium text-slate-500">
                      Risk Tier
                    </p>
                    <p className="mt-1 text-sm font-semibold text-rose-700">
                      Elevated / High
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5">
                    <p className="text-[11px] font-medium text-slate-500">
                      Demo Score
                    </p>
                    <p className="mt-1 font-mono text-lg font-semibold text-navy-950">
                      78.4%
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5">
                    <p className="text-[11px] font-medium text-slate-500">
                      Quality Gate
                    </p>
                    <p className="mt-1 font-mono text-lg font-semibold text-teal-700">
                      95%
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-2.5">
                  <p className="text-xs font-semibold text-slate-700">
                    Illustrative Feature Attribution (Mock SHAP)
                  </p>
                  {[
                    {
                      label: 'Systolic Blood Pressure (156 mmHg)',
                      width: '78%',
                      value: '+0.109',
                      positive: true,
                    },
                    {
                      label: 'Smoking Status (Current Smoker)',
                      width: '68%',
                      value: '+0.145',
                      positive: true,
                    },
                    {
                      label: 'Fasting Glucose (148 mg/dL)',
                      width: '54%',
                      value: '+0.092',
                      positive: true,
                    },
                    {
                      label: 'Diastolic Reference Check',
                      width: '32%',
                      value: '-0.025',
                      positive: false,
                    },
                  ].map((item) => (
                    <div key={item.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600">{item.label}</span>
                        <span
                          className={`font-mono font-medium ${
                            item.positive ? 'text-rose-600' : 'text-teal-700'
                          }`}
                        >
                          {item.value}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            item.positive ? 'bg-rose-500' : 'bg-teal-600'
                          }`}
                          style={{ width: item.width }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <p className="mt-5 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                  Illustrative UI preview only. Connected PyTorch HybridTabNet-QC
                  inference and clinical validation are planned for subsequent
                  development phases.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Overview */}
      <section id="overview" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Product Overview
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-navy-950 sm:text-3xl">
              Built for trustworthy tabular clinical workflows
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              Standard risk calculators often treat missing or noisy measurements
              silently and return opaque probabilities. CardioTrust separates
              data quality verification from risk scoring and surfaces the exact
              clinical factors influencing each output.
            </p>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section id="features" className="border-y border-slate-200/70 bg-slate-50/70 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Platform Capabilities
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-navy-950 sm:text-3xl">
              Designed around transparency and clinical clarity
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: <ShieldCheck className="h-5 w-5" />,
                title: 'Quality-Aware Gating',
                body: 'Evaluates field completeness, physiological bounds, and cross-field consistency before presenting prediction confidence.',
              },
              {
                icon: <BrainCircuit className="h-5 w-5" />,
                title: 'HybridTabNet-QC Inspired',
                body: 'Architected for attentive tabular deep learning paired with structured preprocessing and uncertainty awareness.',
              },
              {
                icon: <Layers className="h-5 w-5" />,
                title: 'SHAP & LIME Views',
                body: 'Inspect global feature importance alongside case-specific positive and protective risk contributions.',
              },
              {
                icon: <FileSearch className="h-5 w-5" />,
                title: 'Audit-Ready History',
                body: 'Search, filter, sort, and export structured assessment records in JSON, CSV, or summary text reports.',
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-card"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-teal-100 bg-teal-50 text-teal-700">
                  {feat.icon}
                </div>
                <h3 className="mt-4 text-base font-semibold text-navy-950">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {feat.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="workflow" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              How It Works
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-navy-950 sm:text-3xl">
              Four-stage clinical analysis pipeline
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Structured Intake',
                desc: 'Enter demographics, blood pressure, lipids, glucose markers, and lifestyle covariates through an adaptable schema form.',
              },
              {
                step: '02',
                title: 'Quality Gate Check',
                desc: 'Automated range checks and completeness scoring highlight anomalies or omitted provisional fields prior to scoring.',
              },
              {
                step: '03',
                title: 'Model Inference',
                desc: 'Phase 1 simulates scoring via a decoupled service layer; Phase 2 connects directly to PyTorch via FastAPI.',
              },
              {
                step: '04',
                title: 'Explainable Report',
                desc: 'Review risk stratification, directional SHAP attributions, and exportable case summaries.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-card"
              >
                <span className="font-mono text-xs font-semibold text-teal-700">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-base font-semibold text-navy-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology & Research Overview */}
      <section
        id="technology"
        className="border-y border-slate-200/70 bg-navy-950 py-16 text-white sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div id="research" className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
                Research Direction
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Inspired by HybridTabNet-QC
              </h2>
              <p className="mt-4 text-sm text-slate-300 leading-relaxed">
                CardioTrust is structured around an academic research roadmap
                investigating hybrid tabular neural architectures with
                quality-control gating. Rather than forcing brittle schemas, the
                intake layer remains adaptable until the target cohort dataset is
                finalized and benchmarked.
              </p>
              <div className="mt-6 rounded-xl border border-slate-800 bg-navy-900/70 p-4 text-xs text-slate-300 leading-relaxed">
                <span className="font-semibold text-teal-300">
                  Current Development Phase:
                </span>{' '}
                Phase 1 delivers the complete frontend foundation and mock
                service contracts. No claims of clinical accuracy or validation
                are made prior to model training and formal evaluation.
              </div>
            </div>

            <div className="lg:col-span-6 grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: <Activity className="h-4.5 w-4.5 text-teal-400" />,
                  label: 'Frontend Foundation (Active)',
                  items: 'React, TypeScript, Vite, Tailwind CSS, Recharts',
                },
                {
                  icon: <Cpu className="h-4.5 w-4.5 text-teal-400" />,
                  label: 'Planned AI Inference (Phase 2)',
                  items: 'Python, FastAPI, PyTorch, HybridTabNet-QC',
                },
                {
                  icon: <BrainCircuit className="h-4.5 w-4.5 text-teal-400" />,
                  label: 'Planned XAI Engine',
                  items: 'SHAP Tree/Deep Explainers & LIME Tabular',
                },
                {
                  icon: <Database className="h-4.5 w-4.5 text-teal-400" />,
                  label: 'Planned Persistence',
                  items: 'MySQL clinical assessment & audit storage',
                },
              ].map((tech) => (
                <div
                  key={tech.label}
                  className="rounded-xl border border-slate-800 bg-navy-900/60 p-5"
                >
                  <div className="flex items-center gap-2.5">
                    {tech.icon}
                    <h3 className="text-sm font-semibold text-white">
                      {tech.label}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                    {tech.items}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Medical Disclaimer */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-6 sm:flex-row sm:items-start">
            <AlertTriangle className="h-6 w-6 shrink-0 text-amber-700" />
            <div>
              <h2 className="text-sm font-semibold text-amber-950">
                Medical & Research Disclaimer
              </h2>
              <p className="mt-1 text-xs text-amber-900 leading-relaxed">
                CardioTrust is an academic research prototype intended solely for
                interface demonstration, software architecture validation, and
                future research workflows. It is not a certified medical device,
                has not undergone clinical validation, and must never be used to
                diagnose, treat, or replace licensed medical judgment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <BrandLogo />
            <p className="mt-2 text-xs text-slate-500">
              Explainable & Quality-Aware Cardiovascular Risk Platform · Phase 1
              Frontend Foundation
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
            <Link to="/login" className="hover:text-navy-950">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-navy-950">
              Register
            </Link>
            <Link to="/app/dashboard" className="hover:text-navy-950">
              Demo Dashboard
            </Link>
            <Link to="/app/explainability" className="hover:text-navy-950">
              Explainable AI
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
