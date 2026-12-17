// A fixed color for each species, shared by every view, so a species keeps its color no
// matter which other species are in the data. floridanus and transitionalis keep the colors
// they've had since week 4.
const SPECIES_COLORS: Record<string, string> = {
    "Sylvilagus floridanus": "#2a78d6",
    "Sylvilagus transitionalis": "#eb6834",
    // Identified only to genus, so it gets the neutral gray used for anything without a color.
    "Sylvilagus": "#898781"
};

export function speciesColor(species: string) {
    return SPECIES_COLORS[species] ?? '#898781';
}

export interface SpeciesInfo {
    commonName: string;
    // Whether the species is native to New England, or was brought here.
    origin?: string;
    // IUCN Red List assessment.
    iucn?: { status: string; year: number; url: string };
}

// What a first-time visitor needs to know about each species.
const SPECIES_INFO: Record<string, SpeciesInfo> = {
    "Sylvilagus floridanus": {
        commonName: "Eastern cottontail",
        origin: "introduced to New England",
        iucn: { status: "Least Concern", year: 2019, url: "https://www.iucnredlist.org/species/41299/45191626" }
    },
    "Sylvilagus transitionalis": {
        commonName: "New England cottontail",
        origin: "native",
        iucn: {
            status: "Vulnerable, population decreasing",
            year: 2019,
            url: "https://www.iucnredlist.org/species/21212/45181534"
        }
    },
    "Sylvilagus": { commonName: "Cottontail, species not identified" }
};

export function speciesInfo(species: string): SpeciesInfo {
    return SPECIES_INFO[species] ?? { commonName: species };
}

// Reduces a subspecies (e.g. "Sylvilagus floridanus mallurus") to its species, the first two
// words of the name, so subspecies are counted with their species.
export function toSpecies(name: string) {
    return name.split(" ").slice(0, 2).join(" ");
}

// True for observations identified only to genus (a one-word name like "Sylvilagus").
export function isGenusOnly(species: string) {
    return !species.includes(" ");
}
