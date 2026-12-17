import { useCallback, useMemo, useState, type UIEvent } from 'react';
import * as d3 from 'd3';
import type { CottontailRow } from './types';
import { speciesColor, speciesInfo } from './species';
import { BADGE_URLS } from './badges';
import { JUVENILE, hasLivingPhoto, matchesFilters, type Filter } from './filters';
import { LIFE_STAGES, PHOTO_EXTENSIONS, formatLicense, observationUrl, photoUrl, type ObservationPhoto } from './photos';
import { PhotoModal } from './PhotoModal';

// Cards added each time the end of the grid scrolls into view. There are over 1,600 photos,
// and every card loads an image, so they aren't all drawn at once.
const PAGE_SIZE = 60;
// How close to the end of the grid, in pixels, scrolling gets before the next page is added.
const LOAD_AHEAD_PX = 800;

// Opacity of the cards that don't match the filter being previewed, the same as the map's dots.
const FADED_OPACITY = 0.15;

interface GalleryCardProps {
    observation: CottontailRow;
    faded: boolean;
    onOpenPhoto: (photo: ObservationPhoto) => void;
}

// One observation: its photo, with the same details as the map's tooltip.
function GalleryCard({ observation, faded, onOpenPhoto }: GalleryCardProps) {
    // Which of PHOTO_EXTENSIONS is being tried; past the end means no photo could be found.
    const [extensionIndex, setExtensionIndex] = useState(0);
    const photoFound = extensionIndex < PHOTO_EXTENSIONS.length;
    const isJuvenile = observation.lifeStage === JUVENILE;
    const lifeStage = observation.lifeStage === null ? null : LIFE_STAGES[observation.lifeStage];
    const details = [lifeStage, `observed ${observation.month}/${observation.day}/${observation.year}`]
        .filter(Boolean).join(" · ");

    return (
        <li
            className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/10 transition-opacity duration-150 dark:bg-gray-800 dark:ring-white/10"
            style={{ opacity: faded ? FADED_OPACITY : 1 }}
        >
            <div className="relative aspect-square bg-gray-100 dark:bg-gray-700">
                {photoFound ? (
                    <button
                        type="button"
                        title="View full-resolution photo"
                        className="block h-full w-full cursor-zoom-in"
                        onClick={() => onOpenPhoto({ observation, extension: PHOTO_EXTENSIONS[extensionIndex] })}
                    >
                        <img
                            src={photoUrl(observation.photoID, PHOTO_EXTENSIONS[extensionIndex])}
                            alt={`Photo of the observed ${observation.species}`}
                            loading="lazy"
                            className="h-full w-full object-cover"
                            // Wrong extension: try the next one, and show a placeholder once they run out.
                            onError={() => setExtensionIndex((i) => i + 1)}
                        />
                    </button>
                ) : (
                    <div className="grid h-full place-items-center text-sm text-gray-500 dark:text-gray-400">
                        Photo unavailable
                    </div>
                )}
                {/* The map's juvenile badge, larger. */}
                {isJuvenile && (
                    <img
                        src={BADGE_URLS.juvenile}
                        alt=""
                        title="Juvenile"
                        className="pointer-events-none absolute left-2 top-2 h-7 w-7 drop-shadow"
                    />
                )}
            </div>
            <div className="p-3 text-sm">
                <p className="flex items-center gap-1.5 font-semibold leading-tight">
                    <span
                        aria-hidden="true"
                        className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: speciesColor(observation.species) }}
                    />
                    {speciesInfo(observation.species).commonName}
                </p>
                <p className="italic text-gray-500 dark:text-gray-400">{observation.species}</p>
                <p className="mt-1 text-gray-700 dark:text-gray-300">{details}</p>
                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                    {observation.stateProvince} · by{" "}
                    <a
                        href={observationUrl(observation.occurrenceID)}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="View this observation on iNaturalist"
                        className="underline decoration-gray-400 underline-offset-2 hover:text-gray-900 hover:decoration-current dark:hover:text-gray-100"
                    >
                        {observation.author}
                    </a>
                    {observation.photoLicenseCode && ` · ${formatLicense(observation.photoLicenseCode)}`}
                </p>
            </div>
        </li>
    );
}

interface GalleryProps {
    // The observations to show: already narrowed by the page's filters and time range.
    rows: CottontailRow[];
    // A filter being previewed elsewhere on the page: cards that don't match it are faded.
    preview: Filter | null;
}

// A grid of photos of living cottontails, newest first.
export function Gallery({ rows, preview }: GalleryProps) {
    const photos = useMemo(
        () => rows.filter(hasLivingPhoto).sort((a, b) =>
            d3.descending(a.year, b.year) || d3.descending(a.month, b.month) ||
            d3.descending(a.day, b.day) || d3.descending(a.occurrenceID, b.occurrenceID)
        ),
        [rows]
    );

    // How many cards are drawn; back to one page whenever the filters or time range change.
    const [shown, setShown] = useState(PAGE_SIZE);
    const [shownFor, setShownFor] = useState(photos);
    if (photos !== shownFor) {
        setShownFor(photos);
        setShown(PAGE_SIZE);
    }

    // Draws another page once the end of the grid scrolls near. A page fills several screens,
    // so there's always more to scroll after one is added.
    const loadMoreNearEnd = (e: UIEvent<HTMLDivElement>) => {
        const s = e.currentTarget;
        if (shown < photos.length && s.scrollTop + s.clientHeight > s.scrollHeight - LOAD_AHEAD_PX) {
            setShown((n) => n + PAGE_SIZE);
        }
    };

    const [openPhoto, setOpenPhoto] = useState<ObservationPhoto | null>(null);
    const closePhoto = useCallback(() => setOpenPhoto(null), []);

    return (
        <div className="flex h-full flex-col gap-2">
            <p className="text-sm text-gray-600 dark:text-gray-400">
                {d3.format(",")(photos.length)} {photos.length === 1 ? "photo" : "photos"} of living cottontails, newest
                first. Click a photo to see it full size.
            </p>
            <div className="min-h-0 flex-1 overflow-y-auto pr-1" onScroll={loadMoreNearEnd}>
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
                    {photos.slice(0, shown).map((d) => (
                        <GalleryCard
                            key={d.occurrenceID}
                            observation={d}
                            faded={preview !== null && !matchesFilters(d, [preview])}
                            onOpenPhoto={setOpenPhoto}
                        />
                    ))}
                </ul>
            </div>
            {openPhoto && (
                <PhotoModal key={openPhoto.observation.occurrenceID} photo={openPhoto} onClose={closePhoto} />
            )}
        </div>
    );
}
