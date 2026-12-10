document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const button = form.querySelector('button[type="submit"]');
    const submitLabel = button.querySelector('[data-i18n="contact.submitBtn"]');
    const sendingLabel = button.querySelector('[data-i18n="contact.sending"]');
    const status = document.getElementById('contactFormStatus');
    const requiredFields = [...form.querySelectorAll('[required]')];
    const translate = key => translations[document.documentElement.lang]?.[key] ?? translations.ar[key];

    function showStatus(key, success = false) {
        status.classList.toggle('text-green-700', success);
        status.classList.toggle('text-red-700', !success);
        status.textContent = key ? translate(key) : '';
    }

    requiredFields.forEach(field => {
        field.addEventListener('input', () => field.setCustomValidity(''));
    });

    // Run native validation with site translations, including for whitespace-only values.
    form.noValidate = true;
    button.disabled = false;
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (button.disabled) return;

        showStatus();
        requiredFields.forEach(field => {
            field.setCustomValidity('');
            if (!field.value.trim()) {
                field.setCustomValidity(translate('contact.required'));
            } else if (field.validity.typeMismatch) {
                field.setCustomValidity(translate('contact.invalidEmail'));
            }
        });
        if (!form.reportValidity()) return;

        const data = new FormData(form);
        const accessKey = data.get('access_key').trim();
        if (!accessKey || accessKey === 'YOUR_WEB3FORMS_ACCESS_KEY') {
            showStatus('contact.missingKey');
            return;
        }

        data.set('access_key', accessKey);
        requiredFields.forEach(field => data.set(field.name, field.value.trim()));
        button.disabled = true;
        submitLabel.hidden = true;
        sendingLabel.hidden = false;
        form.setAttribute('aria-busy', 'true');

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: data,
                signal: AbortSignal.timeout(15000)
            });
            const result = await response.json();
            if (response.ok && result.success === true) {
                form.reset();
                showStatus('contact.success', true);
            } else {
                showStatus('contact.error');
            }
        } catch {
            showStatus('contact.error');
        } finally {
            form.removeAttribute('aria-busy');
            sendingLabel.hidden = true;
            submitLabel.hidden = false;
            button.disabled = false;
        }
    });
});
