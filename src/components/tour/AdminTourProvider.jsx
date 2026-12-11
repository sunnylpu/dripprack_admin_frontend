import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ADMIN_TOUR_STEPS } from './tourSteps.js';

const PENDING_TOUR_KEY = 'dripprack_pending_tour';
const MUTED_TOUR_KEY = 'dripprack_admin_tour_muted';

const AdminTourContext = createContext(null);

export function AdminTourProvider({ children, onForceOpenSidebar, onCloseSidebar }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [dontAutoShowAgain, setDontAutoShowAgain] = useState(() => {
    try {
      return localStorage.getItem(MUTED_TOUR_KEY) === '1';
    } catch {
      return false;
    }
  });

  // Trigger guided tour automatically after an explicit admin login
  useEffect(() => {
    try {
      const pending = sessionStorage.getItem(PENDING_TOUR_KEY) === '1';
      const muted = localStorage.getItem(MUTED_TOUR_KEY) === '1';
      if (pending && !muted) {
        sessionStorage.removeItem(PENDING_TOUR_KEY);
        setStepIndex(0);
        setIsOpen(true);
      } else if (pending && muted) {
        sessionStorage.removeItem(PENDING_TOUR_KEY);
      }
    } catch {
      // Ignore storage failures safely
    }
  }, [location.pathname]);

  const startTour = useCallback(() => {
    setStepIndex(0);
    setIsOpen(true);
  }, []);

  const persistAutoShowPref = useCallback((muted) => {
    setDontAutoShowAgain(muted);
    try {
      if (muted) {
        localStorage.setItem(MUTED_TOUR_KEY, '1');
      } else {
        localStorage.removeItem(MUTED_TOUR_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const closeTour = useCallback(() => {
    setIsOpen(false);
    onCloseSidebar?.();
  }, [onCloseSidebar]);

  const goToStep = useCallback(
    (nextIndex) => {
      const bounded = Math.max(0, Math.min(ADMIN_TOUR_STEPS.length - 1, nextIndex));
      const targetStep = ADMIN_TOUR_STEPS[bounded];
      setStepIndex(bounded);

      // Keep mobile sidebar open only while spotlighting sidebar links on narrow viewports
      if (targetStep?.selector?.startsWith('[data-tour="nav-')) {
        onForceOpenSidebar?.();
      } else {
        onCloseSidebar?.();
      }
    },
    [onForceOpenSidebar, onCloseSidebar]
  );

  const nextStep = useCallback(() => {
    if (stepIndex >= ADMIN_TOUR_STEPS.length - 1) {
      closeTour();
    } else {
      goToStep(stepIndex + 1);
    }
  }, [stepIndex, closeTour, goToStep]);

  const prevStep = useCallback(() => {
    if (stepIndex > 0) {
      goToStep(stepIndex - 1);
    }
  }, [stepIndex, goToStep]);

  const openStepRoute = useCallback(() => {
    const step = ADMIN_TOUR_STEPS[stepIndex];
    if (step?.route && location.pathname !== step.route) {
      navigate(step.route);
    }
    onCloseSidebar?.();
  }, [stepIndex, location.pathname, navigate, onCloseSidebar]);

  const currentStep = ADMIN_TOUR_STEPS[stepIndex] || ADMIN_TOUR_STEPS[0];

  return (
    <AdminTourContext.Provider
      value={{
        isOpen,
        stepIndex,
        totalSteps: ADMIN_TOUR_STEPS.length,
        currentStep,
        dontAutoShowAgain,
        persistAutoShowPref,
        startTour,
        closeTour,
        nextStep,
        prevStep,
        goToStep,
        openStepRoute
      }}
    >
      {children}
    </AdminTourContext.Provider>
  );
}

export function useAdminTour() {
  return useContext(AdminTourContext);
}
