// Service worker registration, update prompt and install prompt.
import { load, save } from './store.js';

const $ = (id) => document.getElementById(id);
const SNOOZE = 14 * 24 * 60 * 60 * 1000;

export function initPwa(note) {
  registerWorker();
  setUpInstall(note);
}

function registerWorker() {
  if (!('serviceWorker' in navigator)) return;
  let reloading = false;
  let accepted = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!accepted || reloading) return;
    reloading = true;
    location.reload();
  });

  const offer = (worker) => {
    $('update-toast').hidden = false;
    $('update').onclick = () => {
      accepted = true;
      worker.postMessage('SKIP_WAITING');
    };
  };

  navigator.serviceWorker.register('sw.js').then((registration) => {
    if (registration.waiting && navigator.serviceWorker.controller) offer(registration.waiting);
    registration.addEventListener('updatefound', () => {
      const worker = registration.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) offer(worker);
      });
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) registration.update().catch(() => {});
    });
  }).catch(() => {
    /* offline support is a bonus; the game runs without it */
  });
}

function setUpInstall(note) {
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (installed) return;

  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const button = $('install');
  const toast = $('install-toast');
  let deferred = null;

  const install = async () => {
    toast.hidden = true;
    if (deferred) {
      await deferred.prompt();
      deferred = null;
      button.hidden = true;
    } else if (isIos) {
      $('settings').close();
      $('ios').showModal();
    }
  };

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferred = event;
    button.hidden = false;
  });
  window.addEventListener('appinstalled', () => {
    toast.hidden = true;
    button.hidden = true;
    note('Installed. Find Closing In on your home screen.');
  });
  if (isIos) button.hidden = false;
  button.addEventListener('click', install);
  $('install-yes').addEventListener('click', install);
  $('install-no').addEventListener('click', () => {
    toast.hidden = true;
    save('installDismissed', Date.now());
  });

  // Ask only after the player has finished a round, and not again for two weeks.
  document.addEventListener('round-finished', () => {
    if ((deferred || isIos) && Date.now() - load('installDismissed', 0) > SNOOZE) {
      setTimeout(() => { toast.hidden = false; }, 1500);
    }
  });
}
