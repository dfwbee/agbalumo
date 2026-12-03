import React, { useEffect, useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { FLAVOURS } from '../data/flavours';

interface RegisterModalProps {
  isOpen: boolean;
  defaultFlavourName: string;
  onClose: () => void;
}

export const RegisterModal: React.FC<RegisterModalProps> = ({
  isOpen,
  defaultFlavourName,
  onClose,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [preferred, setPreferred] = useState(defaultFlavourName);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPreferred(defaultFlavourName);
    }
  }, [isOpen, defaultFlavourName]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Register for Agbalumo Tasting Club"
      onClick={resetAndClose}
    >
      <div
        className="w-full max-w-[420px] rounded-2xl bg-[#FAF9F6] p-6 text-zinc-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-zinc-500 uppercase">
              Agbalumo Club
            </p>
            <h2 className="mt-0.5 text-xl font-semibold tracking-tight text-zinc-900">
              {submitted ? 'Membership Confirmed' : 'Join Seasonal Drops'}
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close registration modal"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-black/5 hover:text-zinc-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-black/8 bg-white p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <div className="text-sm text-zinc-700">
                <p className="font-semibold text-zinc-900">
                  Welcome, {fullName.trim()}
                </p>
                <p className="mt-1">
                  Early pressings for <span className="font-medium">{preferred}</span>{' '}
                  and seasonal tastings will be sent to{' '}
                  <span className="font-medium">{email.trim()}</span>.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-zinc-900 px-5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label
                htmlFor="reg-name"
                className="block text-xs font-medium text-zinc-700"
              >
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Adaeze Okafor"
                className="mt-1.5 h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm text-zinc-900 outline-none focus:border-zinc-900"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-medium text-zinc-700"
              >
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm text-zinc-900 outline-none focus:border-zinc-900"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-zinc-700">
                First Tasting Bottle
              </span>
              <div className="mt-1.5 grid grid-cols-4 gap-1 rounded-lg bg-black/[0.04] p-1">
                {FLAVOURS.map((flavour) => (
                  <button
                    key={flavour.id}
                    type="button"
                    onClick={() => setPreferred(flavour.name)}
                    className={`rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      preferred === flavour.name
                        ? 'bg-white text-zinc-900 shadow-sm'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {flavour.name}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-red-600" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-zinc-900 px-5 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0"
            >
              Register
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
