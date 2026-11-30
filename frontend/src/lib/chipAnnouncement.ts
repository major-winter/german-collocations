// What a screen reader hears when a partner chip opens its sentences below the
// row. The chip itself only says "pressed"; the panel appears elsewhere.
export function openChipAnnouncement(chipText: string | null): string {
    const text = (chipText ?? '').replace(/\s+/g, ' ').trim();
    return text ? `Beispielsätze zu „${text}“ geöffnet` : '';
}

// A polite live region speaks only when its text changes. Opening the same chip again
// (after another group's chip, or a re-tap) would set identical text and stay silent, so
// the repeat swaps a trailing no-break space, which is not read.
export function nextChipAnnouncement(previous: string, chipText: string | null): string {
    const text = openChipAnnouncement(chipText);
    if (text === '') return '';
    return previous === text ? `${text}\u00A0` : text;
}
