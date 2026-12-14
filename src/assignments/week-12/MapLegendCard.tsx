import { useEffect, useState } from 'react';
import { speciesColor, speciesInfo } from './species';

const SEEN_KEY = "week12.mapLegendSeen";

// Open on a first visit; collapsed to its button afterwards.
function readSeen() {
    try {
        return localStorage.getItem(SEEN_KEY) === "true";
    } catch {
        return false;
    }
}

interface MapLegendCardProps {
    mode: "points" | "heatmap";
    // Every species on the map, and the ones the heatmap mixes.
    species: string[];
    heatmapSpecies: string[];
    // The heatmap's color scale as a CSS gradient.
    heatmapGradient: string;
    // The badge images drawn on the map.
    badgeUrls: { photo: string; juvenile: string };
}

// Explains the map's marks to first-time visitors. Floats in the map's lower-left corner.
export function MapLegendCard({ mode, species, heatmapSpecies, heatmapGradient, badgeUrls }: MapLegendCardProps) {
    const [open, setOpen] = useState(() => !readSeen());

    useEffect(() => {
        try {
            localStorage.setItem(SEEN_KEY, "true");
        } catch {
            // Not remembered; the card just opens again next time.
        }
    }, []);

    // Above the Google logo and terms in the bottom-left corner.
    const position = "absolute bottom-8 left-2 z-10";

    if (!open) {
        return (
            <button
                type="button"
                aria-label="What you're seeing on the map"
                title="What you're seeing"
                className={`${position} flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white font-serif text-base font-bold italic text-gray-700 shadow-lg ring-1 ring-black/10 hover:text-gray-950 dark:bg-gray-800 dark:text-gray-200 dark:ring-white/10 dark:hover:text-white`}
                onClick={() => setOpen(true)}
            >
                i
            </button>
        );
    }

    return (
        <section
            aria-label="What you're seeing on the map"
            className={`${position} w-72 max-w-[calc(100%-1rem)] rounded-lg bg-white/95 p-3 text-xs text-gray-700 shadow-lg ring-1 ring-black/10 dark:bg-gray-800/95 dark:text-gray-200 dark:ring-white/10`}
        >
            <div className="mb-2 flex items-center">
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">What you're seeing</h2>
                <button
                    type="button"
                    aria-label="Close the map legend"
                    className="ml-auto flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-base leading-none text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-100"
                    onClick={() => setOpen(false)}
                >
                    ×
                </button>
            </div>

            {mode === "points" ? (
                <>
                    <p className="mb-1">Observations of:</p>
                    <ul className="mb-2 space-y-1.5">
                        {species.map((sp) => {
                            const info = speciesInfo(sp);
                            return (
                                <li key={sp} className="flex gap-2">
                                    <span className="mt-0.5 inline-block h-3 w-3 shrink-0 rounded-full" style={{ background: speciesColor(sp) }} />
                                    <span>
                                        <span className="font-medium text-gray-900 dark:text-gray-100">{info.commonName}</span>
                                        {sp.includes(" ") && <> (<i>{sp}</i>)</>}
                                        {(info.origin || info.iucn) && (
                                            <span className="block text-gray-500 dark:text-gray-400">
                                                {info.origin}
                                                {info.origin && info.iucn && " · "}
                                                {info.iucn && (
                                                    <a
                                                        href={info.iucn.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="underline decoration-gray-400 underline-offset-2 hover:text-gray-900 dark:hover:text-gray-100"
                                                    >
                                                        IUCN: {info.iucn.status} ({info.iucn.year})
                                                    </a>
                                                )}
                                            </span>
                                        )}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                    <ul className="space-y-1.5 border-t border-gray-200 pt-2 dark:border-gray-700">
                        <li className="flex items-center gap-2">
                            <svg width="12" height="12" aria-hidden="true" className="shrink-0">
                                <circle cx="6" cy="6" r="4" fill="#898781" stroke="#ffffff" strokeWidth="1" />
                            </svg>
                            One observation (hover for details)
                        </li>
                        <li className="flex items-center gap-2">
                            <svg width="22" height="22" aria-hidden="true" className="-ml-[5px] shrink-0">
                                <circle cx="11" cy="11" r="10" fill="#898781" stroke="#ffffff" strokeWidth="1.5" />
                                <text x="11" y="14.5" textAnchor="middle" fontSize="9" fontWeight="600" fill="#ffffff">42</text>
                            </svg>
                            <span className="-ml-[5px]">Many nearby observations; click to zoom in</span>
                        </li>
                        <li className="flex items-center gap-2">
                            <img src={badgeUrls.photo} alt="" className="h-[13px] w-[13px] shrink-0" />
                            Has a photo of a living cottontail
                        </li>
                        <li className="flex items-center gap-2">
                            <img src={badgeUrls.juvenile} alt="" className="h-[13px] w-[13px] shrink-0" />
                            Includes a juvenile
                        </li>
                    </ul>
                </>
            ) : (
                heatmapSpecies.length > 0 && (
                    <>
                        <div className="mb-1 flex items-center gap-2">
                            <span>{speciesInfo(heatmapSpecies[0]).commonName}</span>
                            <span className="inline-block h-3 flex-1 rounded-sm" style={{ background: heatmapGradient }} />
                            <span>{speciesInfo(heatmapSpecies[heatmapSpecies.length - 1]).commonName}</span>
                        </div>
                        <p className="text-gray-500 dark:text-gray-400">
                            Colors mix by each species' share of nearby observations. Fainter means fewer
                            observations. Cottontails not identified to species are left out.
                        </p>
                    </>
                )
            )}
        </section>
    );
}
