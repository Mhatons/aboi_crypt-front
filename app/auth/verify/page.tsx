"use client";

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { verifyEmailCode, sendVerificationCode } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { CheckCircle, XCircle, Loader2, ArrowLeft } from "lucide-react";

function VerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';
  const [code, setCode] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(600); // 10 min
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0); // 60s cooldown for resend
  const { toast } = useToast();

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer(t => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const interval = setInterval(() => setResendCooldown(c => c - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [resendCooldown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('Verifying...');
    setError('');
    const result = await verifyEmailCode(email, code);
    if (result.message === 'Email verified successfully') {
      setStatus('Verified! Redirecting...');
      toast({
        title: "✅ Email Verified Successfully!",
        description: "Your account has been activated. Redirecting to dashboard...",
      });
      setTimeout(() => router.push('/dashboard'), 1500);
    } else {
      setError(result.error || result.message || 'Verification failed');
      setStatus('');
      toast({
        title: "❌ Verification Failed",
        description: result.error || result.message || 'Verification failed',
        variant: "destructive",
      });
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError('');
    const result = await sendVerificationCode(email);
    if (result.message === 'Verification code sent') {
      setStatus('Verification code resent!');
      setTimer(600);
      setResendCooldown(60);
      toast({
        title: "📧 Verification Code Sent",
        description: "A new verification code has been sent to your email.",
      });
    } else if (result.error && result.error.includes('wait')) {
      // Backend rate limit error
      setError(result.error);
      // Extract wait time if possible
      const match = result.error.match(/(\d+)/);
      if (match) setResendCooldown(Number(match[1]));
      toast({
        title: "⏳ Please Wait",
        description: result.error,
        variant: "destructive",
      });
    } else {
      setError(result.error || result.message || 'Resend failed');
      toast({
        title: "❌ Resend Failed",
        description: result.error || result.message || 'Failed to resend verification code',
        variant: "destructive",
      });
    }
    setResending(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="bg-white/5 border-white/10 rounded-lg p-8 max-w-md w-full text-center">
        <h2 className="text-2xl font-bold text-white mb-2">Verify Your Email</h2>
        <p className="text-gray-300 mb-4">Enter the 6-digit code sent to <span className="text-purple-300">{email}</span></p>
        <form onSubmit={handleVerify} className="space-y-4">
          <Input
            type="text"
            maxLength={6}
            value={code}
            onChange={e => setCode(e.target.value.replace(/[^0-9]/g, ''))}
            placeholder="Enter verification code"
            className="text-center text-lg tracking-widest bg-white/10 text-white placeholder:text-gray-400"
            required
          />
          <Button type="submit" className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600" disabled={status === 'Verifying...'}>
            {status === 'Verifying...' ? 'Verifying...' : 'Verify'}
          </Button>
        </form>
        <div className="mt-4 text-gray-400">
          {timer > 0 ? (
            <>Code expires in <span className="text-purple-300">{Math.floor(timer/60)}:{(timer%60).toString().padStart(2, '0')}</span></>
          ) : (
            <span className="text-red-400">Code expired. Please resend.</span>
          )}
        </div>
        <Button variant="outline" className="mt-4 w-full border-purple-500/30 text-purple-300 hover:bg-purple-500/20" onClick={handleResend} disabled={resending || resendCooldown > 0}>
          {resending ? 'Resending...' : resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
        </Button>
        {status && <div className="mt-2 text-green-400">{status}</div>}
        {error && <div className="mt-2 text-red-400">{error}</div>}
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyContent />
    </Suspense>
  );
}