'use client';

import { useState } from 'react';
import { Loader2, Check, Send } from 'lucide-react';

export default function NewsletterForm({
  source = 'Newsletter',
  variant = 'default',
  buttonText = 'Subscribe free',
  placeholder = 'Work email',
  className = '',
}) {
  const [email, setEmail] = useState('');
  const [hpWebsite, setHpWebsite] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          source: source,
          hp_website: hpWebsite,
        }),
      });

      if (res.ok) {
        setStatus('success');
        setEmail('');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="w-full h-12 px-4 bg-[#16a34a]/10 border border-[#16a34a]/20 rounded-lg text-[#15803d] dark:text-[#4cc38a] font-medium text-xs flex items-center justify-center gap-2">
        <Check size={16} className="text-[#16a34a] dark:text-[#4cc38a]" />
        <span>You are subscribed! Check your inbox for your first playbook.</span>
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <div className={`w-full ${className}`}>
        <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row items-center gap-3 w-full relative">
          {/* Honeypot field for bot protection */}
          <div className="absolute -left-[9999px] opacity-0 pointer-events-none" aria-hidden="true">
            <input
              type="text"
              name="hp_website"
              tabIndex={-1}
              autoComplete="off"
              value={hpWebsite}
              onChange={(e) => setHpWebsite(e.target.value)}
            />
          </div>
          <input
            type="email"
            aria-label="Work email address"
            placeholder={placeholder}
            required
            className="w-full sm:flex-1 h-12 bg-[var(--surface-card)] dark:bg-white/[0.05] border border-black/10 dark:border-white/10 rounded-lg px-4 text-sm text-[var(--foreground)] placeholder:text-[var(--foreground-muted)] focus:outline-none focus:ring-2 focus:ring-teal-700 dark:focus:ring-teal-400 transition-colors"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full sm:w-auto h-12 px-6 bg-teal-700 hover:bg-teal-800 dark:bg-[#efe9de] dark:hover:bg-white text-white dark:text-[#161513] text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shrink-0 cursor-pointer"
          >
            {status === 'loading' ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <>
                <span>{buttonText}</span>
                <Send size={16} className="translate-y-px" />
              </>
            )}
          </button>
        </form>
        {status === 'error' && (
          <p className="text-[#dc2626] dark:text-[#f87171] text-xs font-medium text-center mt-3">
            Unable to subscribe right now. Please check your email or try again.
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubscribe} className={`space-y-4 w-full relative ${className}`}>
      {/* Honeypot field for bot protection */}
      <div className="absolute -left-[9999px] opacity-0 pointer-events-none" aria-hidden="true">
        <input
          type="text"
          name="hp_website"
          tabIndex={-1}
          autoComplete="off"
          value={hpWebsite}
          onChange={(e) => setHpWebsite(e.target.value)}
        />
      </div>
      <input
        type="email"
        aria-label="Work email address"
        placeholder={placeholder}
        required
        className="w-full h-12 bg-[var(--surface-card)] dark:bg-[var(--surface-raised)] border border-black/10 dark:border-white/10 rounded-lg px-4 text-[var(--foreground)] placeholder:text-[var(--foreground-muted)] focus:outline-none focus:ring-2 focus:ring-teal-700 dark:focus:ring-teal-400 transition-colors text-sm"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button
        type="submit"
        disabled={status === 'loading'}
        className="w-full h-12 bg-teal-700 hover:bg-teal-800 dark:bg-[#efe9de] dark:hover:bg-white text-white dark:text-[#161513] text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
      >
        {status === 'loading' ? (
          <Loader2 size={18} className="animate-spin" />
        ) : (
          <>
            <span>{buttonText}</span>
            <Send size={16} className="translate-y-px" />
          </>
        )}
      </button>
      {status === 'error' && (
        <p className="text-[#dc2626] dark:text-[#f87171] text-xs font-medium text-center mt-1">
          Unable to subscribe right now. Please check your email or try again.
        </p>
      )}
    </form>
  );
}
