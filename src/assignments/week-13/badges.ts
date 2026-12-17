// Badges are small dark circles with a white glyph, sitting on the upper edge of a dot or cluster:
// the camera at the upper right, the juvenile "J" at the upper left.
export type BadgeKind = "photo" | "juvenile";
export const BADGE_SIZE = 13;

const BADGE_GLYPHS: Record<BadgeKind, (c: number) => string> = {
    photo: (c) =>
        `<rect x="${c - 3}" y="${c - 1.5}" width="6" height="4" rx="0.8" fill="#ffffff"/>` +
        `<rect x="${c - 1}" y="${c - 2.6}" width="2" height="1.4" rx="0.3" fill="#ffffff"/>` +
        `<circle cx="${c}" cy="${c + 0.5}" r="1.2" fill="#1f2937"/>`,
    juvenile: (c) =>
        `<text x="${c}" y="${c + 3}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" ` +
        `font-size="8.5" font-weight="700" fill="#ffffff">J</text>`
};

function badgeSvgUrl(kind: BadgeKind) {
    const c = BADGE_SIZE / 2;
    const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="${BADGE_SIZE}" height="${BADGE_SIZE}" viewBox="0 0 ${BADGE_SIZE} ${BADGE_SIZE}">` +
        `<circle cx="${c}" cy="${c}" r="${c - 1}" fill="#1f2937" stroke="#ffffff" stroke-width="1"/>` +
        BADGE_GLYPHS[kind](c) +
        `</svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

// Used both for the map's badge markers and wherever the badges are explained.
export const BADGE_URLS: Record<BadgeKind, string> = { photo: badgeSvgUrl("photo"), juvenile: badgeSvgUrl("juvenile") };
