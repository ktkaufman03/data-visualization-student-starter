import type { CottontailRow } from './types';

// Whether the tooltip can show a photo: only of living cottontails, so nobody is shown a dead
// bunny, and only licensed photos, since unlicensed ones aren't in the open-data bucket.
export const hasLivingPhoto = (d: CottontailRow) => d.isAlive === true && d.photoLicenseCode !== null;

// iNaturalist's "Juvenile" life stage value.
export const JUVENILE = 8;

// Characteristics an observation can be filtered on, matching the map's badges.
export type Trait = "photo" | "juvenile";
export const TRAITS: Record<Trait, { label: string; test: (d: CottontailRow) => boolean }> = {
    photo: { label: "has a photo", test: hasLivingPhoto },
    juvenile: { label: "juvenile", test: (d) => d.lifeStage === JUVENILE }
};

export type Filter = { kind: "species"; species: string } | { kind: "trait"; trait: Trait };

export const filterKey = (f: Filter) => (f.kind === "species" ? `species:${f.species}` : `trait:${f.trait}`);

// Species filters widen each other (any of the chosen species), while traits narrow
// (every chosen trait), so "floridanus + transitionalis + juvenile" means juveniles of either.
export function matchesFilters(d: CottontailRow, filters: Filter[]) {
    const species = filters.filter((f) => f.kind === "species");
    if (species.length > 0 && !species.some((f) => f.species === d.species)) return false;
    return filters.every((f) => f.kind !== "trait" || TRAITS[f.trait].test(d));
}

// An area of the map, as plain numbers so it can be compared and stored in state.
export type Area = { north: number; south: number; east: number; west: number };

export const inArea = (d: CottontailRow, a: Area) =>
    d.decimalLatitude <= a.north && d.decimalLatitude >= a.south &&
    d.decimalLongitude <= a.east && d.decimalLongitude >= a.west;
