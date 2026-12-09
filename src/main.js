import { setupAnalytics, track } from './analytics.js';
import { campaign } from '../site.config.js';

document.documentElement.classList.add('js');
setupAnalytics();

const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-nav');
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
}
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
matchMedia('(min-width: 761px)').addEventListener('change', () => setMenu(false));

for (const link of document.querySelectorAll('[data-cta]')) {
  const destination = new URL(link.href);
  destination.searchParams.set('via', link.dataset.cta);
  link.href = destination.href;
  link.addEventListener('click', () => track('waitlist_click', { placement: link.dataset.cta }));
}

if ('IntersectionObserver' in window) {
  const seen = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting && track('section_view', { section_name: entry.target.dataset.section })) {
        seen.add(entry.target);
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.35 });
  const observeSections = () => {
    for (const section of document.querySelectorAll('[data-section]')) {
      if (!seen.has(section)) {
        observer.unobserve(section);
        observer.observe(section);
      }
    }
  };
  observeSections();
  document.addEventListener('analytics-enabled', observeSections);
}
for (const item of document.querySelectorAll('details[data-topic]')) {
  item.querySelector('summary').addEventListener('click', () => {
    if (!item.open) track('faq_open', { topic: item.dataset.topic });
  });
}

const demo = document.querySelector('#demo');
if (demo) {
  const video = demo.querySelector('video');
  document.querySelector('[data-open-demo]').addEventListener('click', () => {
    demo.showModal();
    track('demo_open');
    video.play().catch(() => { /* The native controls remain available. */ });
  });
  demo.querySelector('.close').addEventListener('click', () => demo.close());
  demo.addEventListener('click', event => {
    if (event.target !== demo) return;
    const box = demo.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) demo.close();
  });
  demo.addEventListener('close', () => video.pause());
  video.addEventListener('playing', () => track('demo_play'), { once: true });
  video.addEventListener('ended', () => track('demo_complete'), { once: true });
}

function setupWaitlist(form) {
  const packStep = form.querySelector('[data-step="pack"]');
  const contactStep = form.querySelector('[data-step="contact"]');
  const continueButton = form.querySelector('#choose-pack');
  const changeButton = form.querySelector('#change-pack');
  const status = form.querySelector('#form-status');
  const packName = () => form.elements.pack.value === 'pair' ? 'pair' : 'single';
  const eventDetails = () => ({ pack: packName(), quantity: packName() === 'pair' ? 2 : 1 });
  const requestedPack = new URLSearchParams(location.search).get('pack');
  if (requestedPack === 'pair' || requestedPack === 'single') form.elements.pack.value = requestedPack;
  contactStep.hidden = true;
  let sending = false;
  let started = false;
  function start() {
    if (started) return;
    started = true;
    track('waitlist_start', eventDetails());
  }
  for (const radio of form.elements.pack) {
    radio.addEventListener('change', () => { start(); track('pack_select', eventDetails()); });
  }
  continueButton.addEventListener('click', () => {
    start();
    track('waitlist_step', { step_name: 'contact', ...eventDetails() });
    document.querySelector('#selection-label').textContent = packName() === 'pair' ? 'The pair · $' + campaign.pairPrice : 'The single · $' + campaign.singlePrice;
    packStep.hidden = true;
    contactStep.hidden = false;
    contactStep.querySelector('h2').focus();
  });
  changeButton.addEventListener('click', () => {
    contactStep.hidden = true;
    packStep.hidden = false;
    form.querySelector('input[name="pack"]:checked').focus();
  });
  form.querySelector('#contact-fields').addEventListener('input', () => track('contact_start', eventDetails()), { once: true });
  form.addEventListener('invalid', event => {
    track('waitlist_validation', { field: event.target.name === 'email' ? 'email' : 'name' });
  }, true);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || form.hidden || contactStep.hidden) return;
    const name = form.elements.name;
    if (!name.value.trim()) {
      name.value = '';
      name.reportValidity();
      return;
    }
    const details = eventDetails();
    const payload = new FormData(form);
    payload.set('name', name.value.trim());
    payload.set('email', form.elements.email.value.trim());
    payload.set('quantity', String(details.quantity));
    sending = true;
    form.querySelector('#contact-fields').disabled = true;
    changeButton.disabled = true;
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Sending your reservation…';
    track('waitlist_submit', details);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 18000);
    try {
      const response = await fetch(form.action, {
        method: 'POST', body: payload, headers: { Accept: 'application/json' }, signal: controller.signal,
      });
      if (!response.ok) {
        track('waitlist_error', { ...details, reason: 'http_' + response.status });
        status.textContent = response.status === 429 ? 'Too many attempts. Please try again in a few minutes.' : 'Your reservation wasn’t accepted. Check your details and try again.';
        return;
      }
      track('generate_lead', details);
      document.querySelector('#confirmed-pack').textContent = details.pack;
      form.reset();
      form.hidden = true;
      const confirmation = document.querySelector('#success');
      confirmation.hidden = false;
      confirmation.querySelector('h2').focus();
    } catch (error) {
      track('waitlist_error', { ...details, reason: error.name === 'AbortError' ? 'timeout' : 'network' });
      status.textContent = 'We couldn’t confirm your reservation. Check your connection and try again.';
    } finally {
      clearTimeout(timeout);
      sending = false;
      form.querySelector('#contact-fields').disabled = false;
      changeButton.disabled = false;
      form.removeAttribute('aria-busy');
    }
  });
}

const form = document.querySelector('#waitlist-form');
if (form) setupWaitlist(form);
