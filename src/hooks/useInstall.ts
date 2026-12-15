import { useCallback, useEffect, useState } from 'react';

interface InstallPromptEvent extends Event { prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }> }
declare global { interface Window { installPrompt?: InstallPromptEvent } }

// iPads call themselves Macs, but a Mac has no touch screen.
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent)
  || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/**
 * Adding the app to the home screen. Chrome on Android gives us its install
 * prompt (the script in the page head keeps it), so one tap is enough. iPhones
 * don't allow that, so `steps` says which instructions to show.
 */
export function useInstall() {
  const [steps, setSteps] = useState<'apple' | 'other' | null>(null);

  useEffect(() => {
    const done = () => {
      window.installPrompt = undefined;
      setSteps(null);
      document.documentElement.setAttribute('data-installed', '');
    };
    window.addEventListener('appinstalled', done);
    return () => window.removeEventListener('appinstalled', done);
  }, []);

  const install = useCallback(() => {
    const event = window.installPrompt;
    if (!event) {
      setSteps(isApple() ? 'apple' : 'other');
      return;
    }
    // The browser lets each prompt be used once.
    window.installPrompt = undefined;
    event.prompt().catch(() => setSteps('other'));
  }, []);

  return { install, steps, close: useCallback(() => setSteps(null), []) };
}
