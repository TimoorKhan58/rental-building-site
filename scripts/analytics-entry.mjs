import { inject, track } from '@vercel/analytics';

const canonical = document.querySelector('link[rel=canonical]');
if (canonical && new URL(canonical.href).origin === location.origin && location.protocol === 'https:') {
  inject();
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-enquiry]');
    if (link) track('WhatsApp enquiry', {
      placement: link.dataset.enquiry,
      unit: link.dataset.unit || 'general'
    });
  });
}
