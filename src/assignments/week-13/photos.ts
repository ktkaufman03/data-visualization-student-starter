import type { CottontailRow } from './types';

export const observationUrl = (occurrenceID: number) => `https://www.inaturalist.org/observations/${occurrenceID}`;

// Shown before opening an observation that isn't known to be of a living bunny.
export const UPSETTING_WARNING = "This observation may be upsetting, are you sure you want to continue?";

// iNaturalist keeps each photo's original file extension, so try the common ones in turn.
// Only openly licensed photos are in this bucket.
export const PHOTO_EXTENSIONS = ["jpg", "jpeg", "JPG", "png"];
// "medium" is up to 500px on its long side, enough to stay sharp in the tooltip's 128px frame
// on high-density screens ("square" is only 75x75 and blurs when scaled up).
export const photoUrl = (photoID: number, extension: string, size: "medium" | "original" = "medium") =>
    `https://inaturalist-open-data.s3.amazonaws.com/photos/${photoID}/${size}.${extension}`;

// "cc-by-nc" -> "CC BY-NC", "cc0" -> "CC0", as licenses are usually written in credits.
export function formatLicense(code: string) {
    return code.startsWith("cc-") ? `CC ${code.slice(3).toUpperCase()}` : code.toUpperCase();
}

// iNaturalist "Life Stage" annotation values found in the data.
export const LIFE_STAGES: Record<number, string> = { 2: "adult", 8: "juvenile" };

// An observation's photo, with the file extension that was found to work.
export interface ObservationPhoto {
    observation: CottontailRow;
    extension: string;
}
