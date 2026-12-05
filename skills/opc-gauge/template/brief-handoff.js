export function handoffKey(href) {
    return 'opc.brief-handoff:' + new URL('.', href).pathname;
}
export function parseBriefInput(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value))
        return null;
    const record = value;
    const limits = { idea: 3000, audience: 300, outcome: 500 };
    const result = { idea: '', audience: '', outcome: '' };
    for (const field of ['idea', 'audience', 'outcome']) {
        const text = record[field];
        if (typeof text !== 'string' || !text.trim() || text.length > limits[field])
            return null;
        result[field] = text.trim();
    }
    return result;
}
export function stageBrief(storage, href, value) {
    const brief = parseBriefInput(value);
    if (!brief)
        return false;
    try {
        storage.setItem(handoffKey(href), JSON.stringify(brief));
        return true;
    }
    catch {
        return false;
    }
}
export function consumeBrief(storage, href) {
    try {
        const key = handoffKey(href), raw = storage.getItem(key);
        storage.removeItem(key);
        if (!raw || raw.length > 32000)
            return null;
        return parseBriefInput(JSON.parse(raw));
    }
    catch {
        return null;
    }
}
