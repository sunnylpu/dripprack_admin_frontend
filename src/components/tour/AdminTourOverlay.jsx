import React, { useEffect, useState, useLayoutEffect, useRef } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { useAdminTour } from './AdminTourProvider.jsx';
import { Button } from '../ui/Button.jsx';

export function AdminTourOverlay() {
  const tour = useAdminTour();
  const cardRef = useRef(null);
  const [targetRect, setTargetRect] = useState(null);
  const [cardHeight, setCardHeight] = useState(500);
  const [viewport, setViewport] = useState({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800
  });

  const isOpen = tour?.isOpen;
  const currentStep = tour?.currentStep;

  useLayoutEffect(() => {
    if (!isOpen) return;

    const measure = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      if (cardRef.current) {
        const h = cardRef.current.offsetHeight;
        if (h > 0) setCardHeight(h);
      }

      if (!currentStep?.selector) {
        setTargetRect(null);
        return;
      }

      const el = document.querySelector(currentStep.selector);
      if (!el) {
        setTargetRect(null);
        return;
      }

      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setTargetRect({
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
          bottom: rect.bottom,
          right: rect.right
        });
      } else {
        setTargetRect(null);
      }
    };

    measure();
    const t = setTimeout(measure, 220);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);

    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [isOpen, currentStep]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') tour.closeTour();
      if (e.key === 'ArrowRight') tour.nextStep();
      if (e.key === 'ArrowLeft') tour.prevStep();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, tour]);

  if (!isOpen || !currentStep) return null;

  const {
    stepIndex,
    totalSteps,
    nextStep,
    prevStep,
    closeTour,
    openStepRoute,
    dontAutoShowAgain,
    persistAutoShowPref
  } = tour;

  const isDesktop = viewport.w >= 768;
  const cardWidth = Math.min(430, viewport.w - 24);
  const effectiveHeight = Math.min(cardHeight || 500, Math.round(viewport.h * 0.85));
  const padding = 8;

  // Compute non-overlapping anchored position on desktop; dock cleanly inside viewport bounds
  let cardStyle = {};
  if (isDesktop && targetRect) {
    const spaceRight = viewport.w - targetRect.right;
    const spaceBelow = viewport.h - targetRect.bottom;
    const maxTop = Math.max(16, viewport.h - effectiveHeight - 20);

    if (spaceRight >= cardWidth + 28) {
      cardStyle = {
        top: `${Math.max(16, Math.min(maxTop, targetRect.top - 12))}px`,
        left: `${targetRect.right + 18}px`
      };
    } else if (spaceBelow >= Math.min(340, effectiveHeight + 24)) {
      cardStyle = {
        top: `${Math.max(16, Math.min(maxTop, targetRect.bottom + 16))}px`,
        left: `${Math.max(20, Math.min(viewport.w - cardWidth - 20, targetRect.left))}px`
      };
    } else {
      cardStyle = {
        top: `${Math.max(16, Math.min(maxTop, Math.round((viewport.h - effectiveHeight) / 2)))}px`,
        left: `${Math.max(20, Math.round((viewport.w - cardWidth) / 2))}px`
      };
    }
  } else if (isDesktop) {
    cardStyle = {
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)'
    };
  } else {
    cardStyle = {
      bottom: '16px',
      left: '12px',
      right: '12px'
    };
  }

  return (
    <div
      className="fixed inset-0 z-[100] pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Admin Tour Step ${stepIndex + 1} of ${totalSteps}`}
    >
      {/* Dimmed Backdrop with Optional Spotlight Cutout */}
      {targetRect ? (
        <>
          <div className="fixed inset-0 bg-black/70 transition-opacity" onClick={closeTour} />
          <div
            className="fixed rounded-lg border-2 border-primary shadow-[0_0_0_9999px_rgba(0,0,0,0.68)] pointer-events-none transition-all duration-200"
            style={{
              top: `${Math.max(0, targetRect.top - padding)}px`,
              left: `${Math.max(0, targetRect.left - padding)}px`,
              width: `${targetRect.width + padding * 2}px`,
              height: `${targetRect.height + padding * 2}px`
            }}
          />
        </>
      ) : (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs" onClick={closeTour} />
      )}

      {/* Guided Explanation Card */}
      <div
        ref={cardRef}
        className="fixed z-[101] bg-surface-container-low border border-outline-variant/60 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        style={isDesktop ? { ...cardStyle, width: `${cardWidth}px` } : cardStyle}
      >
        {/* Header Bar */}
        <div className="px-5 py-3.5 bg-surface-container border-b border-outline-variant/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="p-1.5 rounded bg-primary-container text-on-primary-container shrink-0">
              {stepIndex === 0 ? <Sparkles className="w-4 h-4" /> : <Compass className="w-4 h-4" />}
            </span>
            <div className="min-w-0">
              <span className="font-mono text-[10px] uppercase tracking-widest text-primary block">
                {currentStep.category} &bull; STEP {stepIndex + 1} OF {totalSteps}
              </span>
              <h3 className="font-headline font-bold text-sm sm:text-base text-on-surface leading-snug">
                {currentStep.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={closeTour}
            className="p-1.5 rounded text-outline hover:text-on-surface hover:bg-surface-container-high transition-colors shrink-0"
            aria-label="Close tour"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Progress Bar */}
          <div className="w-full h-1 bg-surface-container rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${Math.round(((stepIndex + 1) / totalSteps) * 100)}%` }}
            />
          </div>

          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-outline block mb-1">
              WHAT THIS IS
            </span>
            <p className="font-body text-xs sm:text-sm text-on-surface leading-relaxed">
              {currentStep.whatItIs}
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-surface-container border border-outline-variant/30 space-y-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-primary font-semibold block">
              HOW TO USE IT
            </span>
            <ul className="space-y-1.5">
              {currentStep.howToUse.map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-on-surface-variant leading-relaxed">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          {currentStep.route && (
            <button
              type="button"
              onClick={openStepRoute}
              className="inline-flex items-center gap-1.5 text-xs font-mono text-primary hover:underline"
            >
              <span>Open {currentStep.route} page right now</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Footer Controls */}
        <div className="px-5 py-3.5 bg-surface-container border-t border-outline-variant/30 space-y-3">
          <label className="flex items-center gap-2 text-[11px] font-mono text-outline cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dontAutoShowAgain}
              onChange={(e) => persistAutoShowPref(e.target.checked)}
              className="accent-primary"
            />
            <span>Don&apos;t auto-show on future logins (replay anytime via Topbar)</span>
          </label>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={closeTour}
              className="text-xs font-mono text-outline hover:text-on-surface transition-colors px-2 py-1"
            >
              Skip Tour
            </button>

            <div className="flex items-center gap-2">
              {stepIndex > 0 && (
                <Button variant="secondary" size="sm" icon={ChevronLeft} onClick={prevStep}>
                  Back
                </Button>
              )}
              <Button variant="primary" size="sm" onClick={nextStep}>
                <span>{stepIndex === totalSteps - 1 ? 'Finish Guide' : 'Next'}</span>
                {stepIndex < totalSteps - 1 && <ChevronRight className="w-3.5 h-3.5" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
