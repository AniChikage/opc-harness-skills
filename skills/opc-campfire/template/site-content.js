// The contact form prepares a draft only. No fetch, background submission or credentials.
const form = document.querySelector('#site-contact-form');
let message = '';
form?.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity())
        return;
    const fields = new FormData(form), value = (name) => String(fields.get(name) || '').trim();
    const status = document.querySelector('#site-contact-status');
    if (!value('name') || !value('message')) {
        status.textContent = 'Enter your name and a message with a little context.';
        return;
    }
    const subject = value('topic') + ' / ' + form.dataset.brand;
    message = `${subject}\n\nFrom: ${value('name')} <${value('email')}>\n${value('url') ? 'Resource: ' + value('url') + '\n' : ''}\n${value('message')}\n`;
    document.querySelector('#site-message-text').textContent = message;
    const preview = document.querySelector('#site-message-preview');
    preview.hidden = false;
    const email = document.querySelector('#site-message-email');
    if (email && form.dataset.email) {
        email.hidden = false;
        email.href = 'mailto:' + encodeURIComponent(form.dataset.email) + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message);
    }
    status.textContent = 'Draft ready. Nothing has been sent.';
    const title = document.querySelector('#site-message-title');
    title.tabIndex = -1;
    title.focus();
});
document.querySelector('#site-message-download')?.addEventListener('click', () => {
    if (!message)
        return;
    const url = URL.createObjectURL(new Blob([message], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'message-draft.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
});
// Keep an old preview from being mistaken for the current form values.
form?.addEventListener('input', () => {
    message = '';
    document.querySelector('#site-message-preview').hidden = true;
    document.querySelector('#site-contact-status').textContent = '';
});
export {};
