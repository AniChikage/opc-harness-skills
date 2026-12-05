import { consumeBrief } from './brief-handoff.js';
import { siteConfig } from './site-config.js';
function $(selector) { return document.querySelector(selector); }
function required(selector) {
    const element = document.querySelector(selector);
    if (!element)
        throw new Error('Missing workspace element: ' + selector);
    return element;
}
const storage = {
    get(key) { try {
        return JSON.parse(localStorage.getItem(`paperplane.${key}`) || "null");
    }
    catch {
        return null;
    } },
    set(key, value) { try {
        localStorage.setItem(`paperplane.${key}`, JSON.stringify(value));
    }
    catch { /* The workspace also works without persistent storage. */ } },
    remove(key) { try {
        localStorage.removeItem(`paperplane.${key}`);
    }
    catch { /* No storage permission. */ } }
};
const examples = [
    { title: 'Maker workspace', idea: 'A quiet workspace for independent makers to plan, build, and share their next project.', audience: 'Independent developers, designers, and solo makers.', outcome: 'Turn ideas into actionable, scoped project plans.' },
    { title: 'Neighborhood seed library', idea: 'A simple way for neighbors to share spare seeds and find out what grows nearby.', audience: 'Home gardeners with a small outdoor space.', outcome: 'Find a local seed swap and start growing one new plant.' },
    { title: 'Reading notebook', idea: 'A small reading notebook that keeps the passages worth remembering close at hand.', audience: 'Readers who want to put useful ideas into practice.', outcome: 'Save one useful passage and decide what to try next.' }
];
let exampleIndex = 0;
let brief = null;
function message(id, text, error = false) {
    const el = $(id);
    if (!el)
        return;
    el.textContent = text;
    el.classList.toggle('error', error);
}
function createBrief(values) {
    const exact = examples.find((example) => example.idea === values.idea);
    const firstSentence = values.idea.split(/[.!?\n]/)[0].trim();
    const title = exact?.title || (firstSentence.length > 58 ? `${firstSentence.slice(0, 55).trim()}…` : firstSentence) || 'My next project';
    return {
        title,
        idea: values.idea,
        audience: values.audience,
        outcome: values.outcome,
        scope: [`Help users ${values.outcome.charAt(0).toLowerCase()}${values.outcome.slice(1).replace(/[.!?]+$/, '')}.`, 'Make one complete path from the first input to a useful result.', 'Share a working version with one person and record what needs to change.']
    };
}
function renderBrief(next) {
    brief = next;
    required('#brief-title').textContent = next.title;
    required('#brief-idea').textContent = next.idea;
    required('#brief-audience').textContent = next.audience;
    required('#brief-scope').replaceChildren(...next.scope.map((item) => { const li = document.createElement('li'); li.textContent = item; return li; }));
}
function markdown(full = false) {
    if (!brief)
        throw new Error('Create a project brief before exporting.');
    const preview = `# ${brief.title}\n\n## The idea\n${brief.idea}\n\n## Who it helps\n${brief.audience}\n\n## Desired outcome\n${brief.outcome}\n\n## First useful version\n${brief.scope.map((item) => `- ${item}`).join('\n')}\n`;
    if (!full)
        return preview;
    return `${preview}\n## Launch checklist\n- [ ] Define what a successful result looks like.\n- [ ] Test the complete workflow with a first-time user.\n- [ ] Check mobile layout, keyboard access, and error states.\n- [ ] Try the exported result in the target environment.\n- [ ] Record the release URL, version, and remaining limitations.\n\n## Next experiment\nWhat is the smallest real-world test that could change your plan?\n\n---\nPrepared with ${siteConfig.brand}.\n`;
}
function currentValues() {
    return { idea: required('#idea').value.trim(), audience: required('#audience').value.trim(), outcome: required('#outcome').value.trim() };
}
function exportBrief() {
    const blob = new Blob([markdown(true)], { type: 'text/markdown;charset=utf-8' });
    const link = document.createElement('a'), url = URL.createObjectURL(blob);
    link.href = url;
    link.download = 'project-brief.md';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    message('#export-message', 'Your free Markdown brief has been downloaded.');
}

function workspace() {
    let incoming = null;
    try {
        incoming = consumeBrief(sessionStorage, location.href);
    }
    catch { /* Storage can be disabled. */ }
    const saved = incoming || storage.get('draft');
    if (saved && typeof saved.idea === 'string' && typeof saved.audience === 'string' && typeof saved.outcome === 'string') {
        required('#idea').value = saved.idea;
        required('#audience').value = saved.audience;
        required('#outcome').value = saved.outcome;
    }
    renderBrief(createBrief(currentValues()));
    if (incoming)
        message('#form-message', 'Your new brief is ready. Choose Create brief to save it in this browser. Your previous saved draft has not been replaced.');
    required('#brief-form').addEventListener('submit', (event) => {
        event.preventDefault();
        const values = currentValues();
        if (!values.idea || !values.audience || !values.outcome) {
            message('#form-message', 'Fill in all three fields to create your brief.', true);
            return;
        }
        renderBrief(createBrief(values));
        storage.set('draft', values);
        message('#form-message', 'Brief updated. Refine the inputs whenever you like.');
    });
    required('[data-action="example"]').addEventListener('click', () => {
        exampleIndex = (exampleIndex + 1) % examples.length;
        const example = examples[exampleIndex];
        required('#idea').value = example.idea;
        required('#audience').value = example.audience;
        required('#outcome').value = example.outcome;
        renderBrief(createBrief(example));
        storage.set('draft', example);
        message('#form-message', 'Example loaded. Make it your own.');
    });
    required('[data-action="copy"]').addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(markdown());
            message('#export-message', 'Preview copied to your clipboard.');
        }
        catch {
            message('#export-message', 'Clipboard access is unavailable. Select and copy the preview text instead.', true);
        }
    });
    required('[data-action="export"]').addEventListener('click', exportBrief);
    required('[data-action="how"]').addEventListener('click', () => required('#how-dialog').showModal());
    document.querySelectorAll('[data-action="close-how"]').forEach((button) => button.addEventListener('click', () => required('#how-dialog').close()));
}

workspace();
