// Shared behaviour for every page design: year, menu, showreel, lead form.
// Pages only need the element ids documented in each block; missing blocks are skipped.
document.addEventListener('DOMContentLoaded', () => {
    // Footer year: <span id="year">
    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();

    // Mobile menu: <button id="menu-button" aria-controls="site-menu" aria-expanded="false"> + <nav id="site-menu" hidden>
    const menuButton = document.getElementById('menu-button');
    const menu = document.getElementById('site-menu');
    if (menuButton && menu) {
        const setMenu = (open) => {
            menuButton.setAttribute('aria-expanded', String(open));
            menu.hidden = !open;
        };
        menuButton.addEventListener('click', () => setMenu(menu.hidden));
        menu.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !menu.hidden) { setMenu(false); menuButton.focus(); }
        });
    }

    // Showreel: <video id="showreel" muted loop playsinline preload="metadata">,
    // <button id="video-toggle" data-state="paused|playing">, <button id="video-mute" aria-pressed="true|false">
    const video = document.getElementById('showreel');
    if (video) {
        const toggle = document.getElementById('video-toggle');
        const mute = document.getElementById('video-mute');
        const sync = () => {
            if (toggle) {
                toggle.dataset.state = video.paused ? 'paused' : 'playing';
                toggle.setAttribute('aria-label', video.paused ? 'Воспроизвести видео' : 'Поставить видео на паузу');
            }
            if (mute) {
                mute.setAttribute('aria-pressed', String(video.muted));
                mute.setAttribute('aria-label', video.muted ? 'Включить звук' : 'Выключить звук');
            }
        };
        const flip = () => (video.paused ? video.play().catch(() => {}) : video.pause());
        video.muted = true;
        video.addEventListener('play', sync);
        video.addEventListener('pause', sync);
        video.addEventListener('volumechange', sync);
        video.addEventListener('click', flip);
        if (toggle) toggle.addEventListener('click', flip);
        if (mute) mute.addEventListener('click', () => { video.muted = !video.muted; });
        sync();

        // Play only while half visible, and never on its own for reduced-motion visitors
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
            new IntersectionObserver(([entry]) => {
                if (entry.isIntersecting) video.play().catch(() => {}); else video.pause();
            }, { threshold: 0.5 }).observe(video);
        }
    }

    // Any link with data-service="seo" (etc.) preselects that service in the form it points to
    document.querySelectorAll('[data-service]').forEach((link) => {
        link.addEventListener('click', () => {
            const select = document.getElementById('service');
            if (!select) return;
            select.value = link.dataset.service;
            select.dispatchEvent(new Event('change'));
        });
    });

    // Lead form: <form id="lead-form" action="/api/submit-form" method="post" novalidate>
    // fields name, phone, company, position, service, howHeard, website (honeypot);
    // <p id="name-error|phone-error|service-error" hidden>, <div id="form-success" tabindex="-1" hidden>, <p id="form-error" role="alert" hidden>
    const form = document.getElementById('lead-form');
    if (form) {
        const submitButton = form.querySelector('button[type="submit"]');
        const submitLabel = submitButton.textContent;
        const successBox = document.getElementById('form-success');
        const errorBox = document.getElementById('form-error');
        const CALL_US = ' Или позвоните нам: +998 (91) 381-03-35.';
        const requiredMessages = {
            name: 'Укажите, как к вам обращаться.',
            phone: 'Введите 9 цифр номера после +998, например 91 123 45 67.',
            service: 'Выберите услугу из списка.'
        };

        // "91 123 45 67", "(91) 123-45-67" or a pasted "+998 91 123 45 67" -> 9 digits; anything else -> ''
        const phoneDigits = (value) => {
            const digits = value.replace(/\D/g, '');
            const local = digits.length === 12 && digits.startsWith('998') ? digits.slice(3) : digits;
            return local.length === 9 ? local : '';
        };

        const checkField = (key) => {
            const field = form.elements[key];
            const ok = key === 'phone' ? phoneDigits(field.value) !== '' : field.value.trim() !== '';
            const error = document.getElementById(key + '-error');
            error.textContent = ok ? '' : requiredMessages[key];
            error.hidden = ok;
            if (ok) field.removeAttribute('aria-invalid'); else field.setAttribute('aria-invalid', 'true');
            return ok;
        };

        // Once a field is flagged, re-check it while the visitor fixes it
        Object.keys(requiredMessages).forEach((key) => {
            const field = form.elements[key];
            field.addEventListener(key === 'service' ? 'change' : 'input', () => {
                if (field.hasAttribute('aria-invalid')) checkField(key);
            });
        });

        const showError = (text) => {
            errorBox.hidden = false;
            errorBox.textContent = text; // set after un-hiding so screen readers announce it
        };

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            successBox.hidden = true;
            errorBox.hidden = true;
            errorBox.textContent = '';

            const invalid = Object.keys(requiredMessages).filter((key) => !checkField(key));
            if (invalid.length) {
                form.elements[invalid[0]].focus();
                return;
            }

            const value = (key) => form.elements[key].value.trim();
            const formData = {
                name: value('name'),
                phone: '+998' + phoneDigits(value('phone')),
                company: value('company'),
                position: value('position'),
                service: value('service'),
                howHeard: value('howHeard'),
                website: value('website') // honeypot, empty for people
            };

            submitButton.disabled = true;
            submitButton.textContent = 'Отправляем...';

            try {
                const response = await fetch(form.action, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData),
                    // older Safari lacks AbortSignal.timeout; it just waits without a limit there
                    signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined
                });
                const result = await response.json().catch(() => ({}));

                if (response.ok) {
                    form.reset();
                    successBox.hidden = false;
                    successBox.focus();
                } else if (response.status === 400 && result.message) {
                    showError(result.message);
                } else {
                    showError('Не удалось отправить заявку. Попробуйте ещё раз через минуту.' + CALL_US);
                }
            } catch (error) {
                console.error('Ошибка отправки формы:', error);
                showError('Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.' + CALL_US);
            } finally {
                submitButton.disabled = false;
                submitButton.textContent = submitLabel;
            }
        });
    }
});
