import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { AuthLayout } from '@/layouts/AuthLayout';
import { FormField } from '@/components/ui/FormField';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { validateEmail, validatePassword } from '@/utils/validators';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, loginAsDemo, isLoading } = useAuth();
  const { addToast } = useToast();

  const [email, setEmail] = useState('elena.vance@cardiotrust-demo.org');
  const [password, setPassword] = useState('demo-password-123');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [forgotModalOpen, setForgotModalOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);

    if (emailError || passwordError) {
      setErrors({
        email: emailError ?? undefined,
        password: passwordError ?? undefined,
      });
      return;
    }

    setErrors({});
    await login({ email, password, rememberMe });
    addToast({
      title: 'Signed in (Demo Mode)',
      description: 'Welcome to the CardioTrust frontend prototype workspace.',
      variant: 'success',
    });
    navigate('/app/dashboard');
  };

  const handleDemoQuickSignIn = async () => {
    await loginAsDemo();
    addToast({
      title: 'Demo clinician session active',
      description: 'Loaded Dr. Elena Vance demo profile.',
      variant: 'info',
    });
    navigate('/app/dashboard');
  };

  return (
    <AuthLayout
      title="Sign in to CardioTrust"
      subtitle="Access the clinical risk analysis and explainability workspace."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormField id="login-email" label="Email Address" required error={errors.email}>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="clinician@institution.org"
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </FormField>

        <FormField
          id="login-password"
          label="Password"
          required
          error={errors.password}
        >
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter at least 8 characters"
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-3 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </FormField>

        <div className="flex items-center justify-between pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
            />
            <span>Remember me on this browser</span>
          </label>

          <button
            type="button"
            onClick={() => setForgotModalOpen(true)}
            className="text-xs font-medium text-teal-700 hover:text-teal-800"
          >
            Forgot password?
          </button>
        </div>

        <div className="pt-2 space-y-2.5">
          <Button
            type="submit"
            isLoading={isLoading}
            className="w-full"
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Sign In (Demo)
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleDemoQuickSignIn}
            disabled={isLoading}
            className="w-full"
          >
            Continue as Demo Clinician
          </Button>
        </div>
      </form>

      <p className="mt-6 text-center text-xs text-slate-600">
        Need a research workspace account?{' '}
        <Link
          to="/register"
          className="font-semibold text-teal-700 hover:text-teal-800"
        >
          Create demo account
        </Link>
      </p>

      <Modal
        isOpen={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        title="Password Reset (Phase 2 Feature)"
        subtitle="Frontend Prototype Notice"
        size="md"
        footer={
          <Button size="sm" onClick={() => setForgotModalOpen(false)}>
            Understood
          </Button>
        }
      >
        <p className="text-sm text-slate-600 leading-relaxed">
          CardioTrust is currently in Phase 1 (Frontend Foundation). Because no
          MySQL database or FastAPI authentication service is connected yet,
          email-based password recovery is disabled. You can sign in using any
          valid email and an 8+ character password, or click{' '}
          <span className="font-semibold text-navy-950">
            Continue as Demo Clinician
          </span>
          .
        </p>
      </Modal>
    </AuthLayout>
  );
}
