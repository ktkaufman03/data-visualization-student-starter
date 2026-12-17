import { useEffect, useMemo, useState } from 'react';
import { csvParse } from 'd3-dsv';
import * as d3 from 'd3';
import type { CottontailRow } from './types';
import { isGenusOnly, toSpecies } from './species';
import { filterKey, inArea, matchesFilters, type Area, type Filter } from './filters';
import { useTimeFilter } from './useTimeFilter';
import { PageIntro } from './PageIntro';
import { FilterControls } from './FilterControls';
import { TrendPanel } from './TrendPanel';
import { SpeciesBarChart } from './SpeciesBarChart';
import { GeographyMap } from './GeographyMap';
import { Gallery } from './Gallery';

const DATA_URL = `${import.meta.env.BASE_URL}/data/inaturalist-ne-cottontails-v3/inat_all_cottontails_ne.csv`;

// Empty cells in the CSV are nulls in the source data.
function orNull<T>(value: string | undefined, convert: (value: string) => T): T | null {
    return value ? convert(value) : null;
}

const TABS = [
    { id: 'geography', label: 'Geography' },
    { id: 'bars', label: 'Bars' },
    { id: 'gallery', label: 'Gallery' }
] as const;

type TabId = typeof TABS[number]['id'];

const hasSpecies = (d: CottontailRow) => d.species !== "Unknown";

// The page: one question, one set of filters and one trend panel, shared by every view. The tabs
// only choose which view is the main one.
export function ProjectV4() {
    const [data, setData] = useState<CottontailRow[] | null>(null);
    const [tab, setTab] = useState<TabId>('geography');

    useEffect(() => {
        let cancelled = false;

        fetch(DATA_URL)
            .then((response) => response.text())
            .then((text) => {
                if (cancelled) return;
                const parsed = csvParse(text);
                const converted: CottontailRow[] = parsed.map((row) => ({
                    occurrenceID: +row.occurrenceID,
                    // Subspecies are merged into their species.
                    species: row.species ? toSpecies(row.species) : "Unknown",
                    stateProvince: row.stateProvince || "Unknown",
                    // Written by pandas as "True"/"False".
                    isAlive: orNull(row.isAlive, (v) => v === "True"),
                    // Written as "2.0"/"8.0", since pandas stores a column with blanks as floats.
                    lifeStage: orNull(row.lifeStage, Number),
                    decimalLatitude: +row.decimalLatitude,
                    decimalLongitude: +row.decimalLongitude,
                    day: +row.day,
                    month: +row.month,
                    year: +row.year,
                    licenseCode: row.licenseCode || null,
                    photoID: +row.photoID,
                    photoLicenseCode: row.photoLicenseCode || null,
                    author: row.author ?? ""
                }));
                setData(converted);
            })
            .catch((error) => {
                console.error('Failed to load data', error);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    // --- Shared controls ------------------------------------------------------------------------

    // One time range for the whole page. The slider and the trend chart's brush both edit it.
    const { filtered, timeSlider, extent, range, setRange } = useTimeFilter(data);

    // In the order they were added, so "Undo last filter" can take off the newest.
    const [filters, setFilters] = useState<Filter[]>([]);
    const toggleFilter = (f: Filter) =>
        setFilters((fs) => (fs.some((g) => filterKey(g) === filterKey(f)) ? fs.filter((g) => filterKey(g) !== filterKey(f)) : [...fs, f]));

    // The filter whose control is hovered or focused, previewed in the main view.
    const [preview, setPreview] = useState<Filter | null>(null);
    // Leaving only clears the preview if it's still this control's, in case another was entered first.
    const previewFilter = (f: Filter, previewing: boolean) =>
        setPreview((p) => (previewing ? f : p && filterKey(p) === filterKey(f) ? null : p));

    // Opened from the trend panel's note, as well as by clicking it.
    const [aboutOpen, setAboutOpen] = useState(false);

    // Every species in the data, for the filter controls.
    const species = useMemo(
        () => Array.from(new Set((data ?? []).filter(hasSpecies).map((d) => d.species))).sort(d3.ascending),
        [data]
    );
    const identifiedSpecies = useMemo(() => species.filter((sp) => !isGenusOnly(sp)), [species]);

    // What every view shows: the time range and filters applied.
    const filteredRows = useMemo(
        () => (filtered ?? []).filter((d) => hasSpecies(d) && matchesFilters(d, filters)),
        [filtered, filters]
    );
    const totalCount = useMemo(() => (data ?? []).filter(hasSpecies).length, [data]);
    // Only once the data has loaded, and only when filters are on, since that's what the warning offers to undo.
    const filteredToNothing = data !== null && filters.length > 0 && filteredRows.length === 0;

    // --- Trend area -------------------------------------------------------------------------------

    // In Geography, the trend counts whatever the map shows, unless that's been locked in place.
    const [viewArea, setViewArea] = useState<Area | null>(null);
    const [lockedArea, setLockedArea] = useState<Area | null>(null);
    // In Bars, it counts every state, or the one picked by clicking its bars. In Gallery, every state.
    const [selectedState, setSelectedState] = useState<string | null>(null);

    // The same observations as the views (same filters), but across every year, since the chart
    // shows them all and marks the selected years on top. Only observations identified to species.
    const trendRows = useMemo(() => {
        const inTrendArea = (d: CottontailRow) => {
            if (tab === "bars") return selectedState === null || d.stateProvince === selectedState;
            if (tab === "gallery") return true;
            const area = lockedArea ?? viewArea;
            return area !== null && inArea(d, area);
        };
        return (data ?? []).filter((d) =>
            hasSpecies(d) && !isGenusOnly(d.species) && matchesFilters(d, filters) && inTrendArea(d)
        );
    }, [data, filters, tab, selectedState, lockedArea, viewArea]);

    const areaLabel = tab === "bars"
        ? selectedState ?? "all states"
        : tab === "gallery"
            ? "all states"
            : lockedArea ? "the locked area" : "the visible map area";

    // Years with fewer than 50 records in the whole dataset, whose counts say little.
    const fewRecordYears = useMemo(() => {
        const perYear = d3.rollup(data ?? [], (v) => v.length, (d) => d.year);
        const [first, last] = d3.extent(perYear.keys());
        if (first === undefined || last === undefined) return new Set<number>();
        // Including the years with no records at all.
        return new Set(d3.range(first, last + 1).filter((year) => (perYear.get(year) ?? 0) < 50));
    }, [data]);

    return (
        <div className="flex flex-col w-full h-full gap-3 p-4">
            <PageIntro aboutOpen={aboutOpen} onAboutOpenChange={setAboutOpen} />

            <FilterControls
                species={species}
                filters={filters}
                onToggle={toggleFilter}
                onPreview={previewFilter}
                shown={filteredRows.length}
                total={totalCount}
                timeSlider={timeSlider}
            />

            <div role="tablist" aria-label="Main view" className="flex gap-4 border-b border-gray-200 dark:border-gray-700">
                {TABS.map((t) => {
                    const isActive = tab === t.id;
                    return (
                        <button
                            key={t.id}
                            id={`tab-${t.id}`}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            aria-controls={`panel-${t.id}`}
                            className={`-mb-px border-b-2 px-1 pb-2 text-sm cursor-pointer ${
                                isActive
                                    ? "border-black text-black dark:border-white dark:text-white"
                                    : "border-transparent text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white"
                            }`}
                            onClick={() => setTab(t.id)}
                        >
                            {t.label}
                        </button>
                    );
                })}
            </div>

            {/* The main view, with the trend panel beside it (below it on narrow screens). */}
            <div className="flex flex-1 min-h-0 flex-col gap-2 lg:flex-row">
                <div className="relative flex-1 min-h-0">
                    {filteredToNothing && (
                        // Floats over the top of the view; the view underneath stays usable.
                        <div className="pointer-events-none absolute inset-x-0 top-12 z-20 flex justify-center px-4">
                            <div
                                role="status"
                                className="pointer-events-auto flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-900 shadow-lg dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100"
                            >
                                <span>
                                    <span aria-hidden="true">⚠ </span>
                                    No observations match {filters.length === 1 ? "this filter" : "this combination of filters"} in
                                    the selected time range.
                                </span>
                                <button
                                    type="button"
                                    className="cursor-pointer font-medium underline underline-offset-2 hover:text-amber-950 dark:hover:text-white"
                                    onClick={() => setFilters((fs) => fs.slice(0, -1))}
                                >
                                    Undo last filter
                                </button>
                                <button
                                    type="button"
                                    className="cursor-pointer font-medium underline underline-offset-2 hover:text-amber-950 dark:hover:text-white"
                                    onClick={() => setFilters([])}
                                >
                                    Clear all
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Both views stay mounted, so the map keeps its view across tab switches. */}
                    <div
                        role="tabpanel"
                        id="panel-geography"
                        aria-labelledby="tab-geography"
                        hidden={tab !== 'geography'}
                        className="h-full"
                    >
                        <GeographyMap
                            points={filteredRows}
                            allData={data}
                            preview={preview}
                            onViewAreaChange={setViewArea}
                        />
                    </div>
                    <div
                        role="tabpanel"
                        id="panel-bars"
                        aria-labelledby="tab-bars"
                        hidden={tab !== 'bars'}
                        className="h-full"
                    >
                        <SpeciesBarChart
                            rows={filteredRows}
                            allData={data}
                            preview={preview}
                            selectedState={selectedState}
                            onSelectState={setSelectedState}
                        />
                    </div>
                    <div
                        role="tabpanel"
                        id="panel-gallery"
                        aria-labelledby="tab-gallery"
                        hidden={tab !== 'gallery'}
                        className="h-full"
                    >
                        <Gallery rows={filteredRows} preview={preview} />
                    </div>
                </div>

                {extent && range && (
                    <TrendPanel
                        rows={trendRows}
                        species={identifiedSpecies}
                        extent={extent}
                        range={range}
                        onRangeChange={setRange}
                        fewRecordYears={fewRecordYears}
                        areaLabel={areaLabel}
                        onClearArea={tab === "bars" && selectedState ? () => setSelectedState(null) : undefined}
                        showLock={tab === "geography"}
                        locked={lockedArea !== null}
                        onLockedChange={(locked) => setLockedArea(locked ? viewArea : null)}
                        onPreviewSpecies={(sp) => setPreview(sp ? { kind: "species", species: sp } : null)}
                        onShowAbout={() => setAboutOpen(true)}
                    />
                )}
            </div>
        </div>
    );
}
