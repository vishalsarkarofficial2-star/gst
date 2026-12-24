const menu = document.querySelector('.menu');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px 40px 0px' });
  document.querySelectorAll('.servicecard, .process-grid article, .audience-grid article, .planning-grid article, .about-feature, .projectstrip, .panel, .steps > div, .projectcard, .value-grid, .faq-block').forEach(el => {
    if (el.getBoundingClientRect().top > window.innerHeight + 40) {
      el.classList.add('reveal-pending');
      revealObserver.observe(el);
    }
  });
  reducedMotion.addEventListener('change', event => {
    if (event.matches) {
      document.querySelectorAll('.reveal-pending').forEach(el => el.classList.add('reveal-visible'));
      revealObserver.disconnect();
    }
  });
}
const platformPause = document.querySelector('.platform-pause');
if (platformPause) {
  platformPause.addEventListener('click', () => {
    const paused = platformPause.closest('.platforms').classList.toggle('is-paused');
    platformPause.setAttribute('aria-pressed', String(paused));
    platformPause.textContent = paused ? 'Resume movement' : 'Pause movement';
  });
}
const nav = document.querySelector('.nav nav');
if (menu && nav) {
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) {
      nav.classList.remove('open');
      menu.setAttribute('aria-expanded', 'false');
    }
  });
}
document.querySelectorAll('.year').forEach(el => el.textContent = new Date().getFullYear());
document.querySelectorAll('.review-carousel').forEach(carousel => {
  const track = carousel.querySelector('.review-track');
  const cards = Array.from(track.querySelectorAll('.review-card'));
  const prev = carousel.querySelector('[data-review-prev]');
  const next = carousel.querySelector('[data-review-next]');
  const position = carousel.querySelector('.review-position');
  const current = () => Math.max(0, Math.min(cards.length - 1, Math.round(track.scrollLeft / (track.clientWidth || 1))));
  const update = () => {
    const index = current();
    const label = (index + 1) + ' / ' + cards.length;
    if (position.textContent !== label) position.textContent = label;
    prev.disabled = index === 0;
    next.disabled = index === cards.length - 1;
  };
  const go = index => {
    const target = Math.max(0, Math.min(cards.length - 1, index));
    track.scrollTo({left: target * track.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  };
  prev.addEventListener('click', () => go(current() - 1));
  next.addEventListener('click', () => go(current() + 1));
  track.addEventListener('keydown', event => {
    if (event.target !== track || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    go(current() + (event.key === 'ArrowRight' ? 1 : -1));
  });
  let drag = null;
  track.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('a,button')) return;
    drag = {x: event.clientX, left: track.scrollLeft, active: false};
  });
  track.addEventListener('pointermove', event => {
    if (!drag) return;
    const distance = event.clientX - drag.x;
    if (!drag.active && Math.abs(distance) > 5) {
      drag.active = true;
      track.classList.add('is-dragging');
      track.setPointerCapture(event.pointerId);
    }
    if (drag.active) track.scrollLeft = drag.left - distance;
  });
  const finishDrag = () => {
    if (!drag) return;
    const active = drag.active;
    const index = current();
    drag = null;
    track.classList.remove('is-dragging');
    if (active) go(index);
  };
  track.addEventListener('pointerup', finishDrag);
  track.addEventListener('pointercancel', finishDrag);
  track.addEventListener('lostpointercapture', finishDrag);
  track.addEventListener('pointerleave', () => { if (drag && !drag.active) drag = null; });
  track.addEventListener('scroll', update, {passive:true});
  window.addEventListener('resize', update);
  update();
});
document.querySelectorAll('.service-enquiry-form').forEach(enquiryForm => {
  const status = enquiryForm.querySelector('.enquiry-status');
  const projectMessage = enquiryForm.elements.message;
  if (projectMessage) {
    let lastPlanMessage = '';
    document.querySelectorAll('[data-website-plan]').forEach(link => {
      link.addEventListener('click', () => {
        const nextMessage = 'Website package: ' + link.dataset.websitePlan;
        if (!projectMessage.value.trim() || projectMessage.value === lastPlanMessage) {
          projectMessage.value = nextMessage;
          lastPlanMessage = nextMessage;
        } else if (!projectMessage.value.includes(nextMessage)) {
          projectMessage.value += '\n' + nextMessage;
        }
      });
    });
  }
  const selectedPlan = enquiryForm.querySelector('.selected-plan');
  if (selectedPlan) {
    document.querySelectorAll('[data-gst-plan]').forEach(link => {
      link.addEventListener('click', () => {
        enquiryForm.elements.plan.value = link.dataset.gstPlan;
        selectedPlan.textContent = 'Selected plan: ' + link.dataset.planName;
        selectedPlan.hidden = false;
      });
    });
  }
  enquiryForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!enquiryForm.reportValidity()) return;
    if (location.protocol === 'file:') {
      status.textContent = 'Please open the website using the Node server to submit enquiries.';
      return;
    }
    const submit = enquiryForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    status.textContent = 'Submitting your enquiry…';
    try {
      const response = await fetch(enquiryForm.action, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
        body: JSON.stringify(Object.fromEntries(new FormData(enquiryForm)))
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to save your enquiry.');
      enquiryForm.reset();
      if (selectedPlan) { selectedPlan.hidden = true; selectedPlan.textContent = ''; }
      status.textContent = 'Thank you! Your enquiry has been received.';
    } catch (error) {
      status.textContent = error.message || 'Unable to submit. Please try again.';
    } finally {
      submit.disabled = false;
    }
  });
});
const form = document.querySelector('#enquiry');
if (form) {
  const service = new URLSearchParams(location.search).get('service');
  const select = form.elements.service;
  if (service && Array.from(select.options).some(option => option.value === service)) select.value = service;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const label = select.value ? select.options[select.selectedIndex].text : 'General enquiry';
    const subject = 'Project enquiry: ' + label;
    const body = 'Name: ' + data.get('name') + '\nContact: ' + data.get('contact') + '\nService: ' + label + '\n\nProject details:\n' + data.get('message');
    document.querySelector('#formstatus').textContent = 'Your email app should open with the enquiry. If it does not, email vishalsarkar.info@gamil.com directly.';
    location.href = 'mailto:vishalsarkar.info@gamil.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
}
