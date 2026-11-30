// What a screen reader hears when a partner chip opens its sentences below the
// row. The chip itself only says "pressed"; the panel appears elsewhere.
export function openChipAnnouncement(chipText: string | null): string {
    const text = (chipText ?? '').replace(/\s+/g, ' ').trim();
    return text ? `Beispielsätze zu „${text}“ geöffnet` : '';
}
