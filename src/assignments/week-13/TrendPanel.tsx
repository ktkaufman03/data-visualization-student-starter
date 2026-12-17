import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import type { CottontailRow } from './types';
import type { MonthRange } from './time';
import { speciesColor, speciesInfo } from './species';
import { useDimensions } from '../../helpers/useDimensions';

const MARGIN = { top: 20, right: 96, bottom: 28, left: 44 };

// The symlog axis is labelled at powers of ten (plus zero), which read like a log scale.
const Y_TICKS = [0, 1, 10, 100, 1000, 10000];

const formatCount = d3.format(",");
const formatShare = d3.format(".1%");

const EXPANDED_KEY = "week12.trendPanelExpanded";

function readExpanded() {
    try {
        return localStorage.getItem(EXPANDED_KEY) !== "false";
    } catch {
        return true;
    }
}

function writeExpanded(expanded: boolean) {
    try {
        localStorage.setItem(EXPANDED_KEY, String(expanded));
    } catch {
        // Not remembered; the panel still works.
    }
}

// "Eastern cottontail" -> "Eastern", for the labels at the ends of the lines.
const shortName = (species: string) => speciesInfo(species).commonName.replace(/ cottontail$/, "");

export interface TrendPanelProps {
    // The observations to count: already filtered and limited to the area, but not by time.
    rows: CottontailRow[];
    // The species to draw a line for, in a fixed order so colors and labels don't move.
    species: string[];
    // The first and last month the time range can reach, and the selected range.
    extent: MonthRange;
    range: MonthRange;
    onRangeChange: (range: MonthRange) => void;
    // Years with so few records in the whole dataset that their counts say little.
    fewRecordYears: Set<number>;
    // What area is being counted, e.g. "the visible map area" or a state's name.
    areaLabel: string;
    // When given, a button next to the area label clears the area back to everything.
    onClearArea?: () => void;
    // Whether to offer locking the area (only meaningful while it follows the map), and its state.
    showLock: boolean;
    locked: boolean;
    onLockedChange: (locked: boolean) => void;
    // Hovering a species in the panel's legend previews it on the map.
    onPreviewSpecies: (species: string | null) => void;
    onShowAbout: () => void;
}

// Observations per year for the visible map area, one line per species. Dragging across the
// chart selects a time range, which is the same range as the time slider above the map.
export function TrendPanel(props: TrendPanelProps) {
    const [expanded, setExpanded] = useState(readExpanded);
    const toggle = () => {
        setExpanded(!expanded);
        writeExpanded(!expanded);
    };

    return (
        <aside
            aria-label="Observations by year"
            className={`flex shrink-0 flex-col rounded border border-gray-200 text-sm dark:border-gray-700 ${
                expanded ? "h-72 lg:h-auto lg:w-[35%] lg:min-w-[320px]" : "lg:w-10"
            }`}
        >
            {expanded ? (
                <>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-gray-200 px-3 py-2 dark:border-gray-700">
                        <h2 className="font-semibold">Observations by year</h2>
                        <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                            in {props.areaLabel}
                            {props.onClearArea && (
                                <button
                                    type="button"
                                    aria-label="Show all states"
                                    title="Show all states"
                                    className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-base leading-none hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-gray-100"
                                    onClick={props.onClearArea}
                                >
                                    ×
                                </button>
                            )}
                        </span>
                        {props.showLock && (
                            <label className="ml-auto flex cursor-pointer items-center gap-1 text-gray-600 dark:text-gray-400">
                                <input
                                    type="checkbox"
                                    checked={props.locked}
                                    onChange={(e) => props.onLockedChange(e.target.checked)}
                                    className="cursor-pointer accent-black dark:accent-white"
                                />
                                Lock to this area
                            </label>
                        )}
                        <button
                            type="button"
                            aria-label="Collapse the trend panel"
                            title="Collapse"
                            className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded text-lg leading-none text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100 ${props.showLock ? "" : "ml-auto"}`}
                            onClick={toggle}
                        >
                            »
                        </button>
                    </div>
                    <TrendChart {...props} />
                    <p className="px-3 pb-2 text-xs text-gray-500 dark:text-gray-400">
                        Drag across the chart to pick years; everything else follows. Citizen-science records, not a
                        census —{" "}
                        <button
                            type="button"
                            className="cursor-pointer underline underline-offset-2 hover:text-gray-900 dark:hover:text-gray-100"
                            onClick={props.onShowAbout}
                        >
                            about this data
                        </button>
                        .
                    </p>
                </>
            ) : (
                <button
                    type="button"
                    aria-label="Expand the trend panel"
                    title="Show observations by year"
                    className="flex h-full w-full cursor-pointer items-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 lg:flex-col lg:px-0 lg:py-3"
                    onClick={toggle}
                >
                    <span className="text-lg leading-none">«</span>
                    <span className="lg:[writing-mode:vertical-rl]">Observations by year</span>
                </button>
            )}
        </aside>
    );
}

function TrendChart({ rows, species, extent, range, onRangeChange, fewRecordYears, onPreviewSpecies }: TrendPanelProps) {
    const { ref: divRef, dimensions } = useDimensions();
    const innerWidth = Math.max(0, dimensions.width - MARGIN.left - MARGIN.right);
    const innerHeight = Math.max(0, dimensions.height - MARGIN.top - MARGIN.bottom);

    const firstYear = Math.floor(extent[0] / 12);
    const lastYear = Math.floor(extent[1] / 12);
    const years = useMemo(() => d3.range(firstYear, lastYear + 1), [firstYear, lastYear]);

    // counts.get(species).get(year), with missing years counted as zero.
    const counts = useMemo(
        () => d3.rollup(rows, (v) => v.length, (d) => d.species, (d) => d.year),
        [rows]
    );
    const countOf = (sp: string, year: number) => counts.get(sp)?.get(year) ?? 0;
    const maxCount = d3.max(species, (sp) => d3.max(years, (yr) => countOf(sp, yr))) ?? 0;

    // Years run along x as continuous values, so a year's records sit in the band [year, year + 1)
    // and a month m sits at m / 12. That lets the brush and the month-precise slider share a scale.
    const x = d3.scaleLinear([firstYear, lastYear + 1], [0, innerWidth]);
    // Symlog behaves like a log scale (thousands and single digits both readable, with the gap
    // between two lines showing their ratio) but, unlike one, has room for zero.
    // Ticks up to the first power of ten at or above the largest count.
    const yTicks = Y_TICKS.filter((_tick, i) => i === 0 || Y_TICKS[i - 1] < Math.max(1, maxCount));
    const y = d3.scaleSymlog([0, yTicks[yTicks.length - 1]], [innerHeight, 0]);

    // Runs of consecutive sparse years, each shaded as one band.
    const fewRecordBands = useMemo(() => {
        const bands: [number, number][] = [];
        for (const yr of years) {
            if (!fewRecordYears.has(yr)) continue;
            const last = bands[bands.length - 1];
            if (last && last[1] === yr) last[1] = yr + 1;
            else bands.push([yr, yr + 1]);
        }
        return bands;
    }, [years, fewRecordYears]);

    // Year labels spaced at least ~44px apart.
    const yearStep = Math.max(1, Math.ceil(years.length / Math.max(1, innerWidth / 44)));
    const yearTicks = years.filter((yr) => (yr - firstYear) % yearStep === 0);

    // --- Brushing ---------------------------------------------------------------------------
    const brushGroup = useRef<SVGGElement>(null);
    const brushRef = useRef<d3.BrushBehavior<unknown> | null>(null);
    // The brush's handlers are created once per size, so they read the latest values from here.
    const latest = useRef({ x, extent, onRangeChange });
    useEffect(() => {
        latest.current = { x, extent, onRangeChange };
    });

    useEffect(() => {
        const g = brushGroup.current;
        if (!g || innerWidth <= 0 || innerHeight <= 0) return;

        const clamp = (m: number) => Math.max(latest.current.extent[0], Math.min(latest.current.extent[1], m));
        // Pixel selection -> inclusive month range, optionally snapped to whole years.
        const toRange = ([a, b]: [number, number], snap: boolean): MonthRange => {
            const scale = latest.current.x;
            let from = scale.invert(a), to = scale.invert(b);
            if (snap) {
                from = Math.round(from);
                to = Math.max(from + 1, Math.round(to));
            }
            return [clamp(Math.round(from * 12)), clamp(Math.round(to * 12) - 1)];
        };

        const brush = d3.brushX()
            .extent([[0, 0], [innerWidth, innerHeight]])
            // Only the user's own drags change the range; moves made to follow the slider don't.
            .on("brush", (e: d3.D3BrushEvent<unknown>) => {
                if (!e.sourceEvent || !e.selection) return;
                latest.current.onRangeChange(toRange(e.selection as [number, number], false));
            })
            .on("end", (e: d3.D3BrushEvent<unknown>) => {
                if (!e.sourceEvent) return;
                // Clicking without dragging clears the selection: back to every year.
                if (!e.selection) {
                    latest.current.onRangeChange(latest.current.extent);
                    return;
                }
                latest.current.onRangeChange(toRange(e.selection as [number, number], true));
            });
        brushRef.current = brush;

        const selection = d3.select(g);
        selection.call(brush);
        selection.select(".overlay").attr("cursor", "crosshair");
        // Outlined, so the selected years don't read as another "few records" band.
        selection.select(".selection")
            .attr("fill", "currentColor").attr("fill-opacity", 0.1)
            .attr("stroke", "currentColor").attr("stroke-opacity", 0.6).attr("stroke-width", 1)
            .attr("shape-rendering", "crispEdges");

        return () => {
            selection.on(".brush", null);
            selection.selectAll("*").remove();
            brushRef.current = null;
        };
    }, [innerWidth, innerHeight]);

    // Keep the brush showing the current range, whichever control set it. The full range shows
    // as no selection at all.
    const isFullRange = range[0] === extent[0] && range[1] === extent[1];
    useEffect(() => {
        const g = brushGroup.current;
        const brush = brushRef.current;
        if (!g || !brush) return;
        d3.select(g).call(brush.move, isFullRange ? null : [x(range[0] / 12), x((range[1] + 1) / 12)]);
        // x is rebuilt every render; its inputs are covered by the other dependencies.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [range[0], range[1], isFullRange, innerWidth, firstYear, lastYear]);

    // --- Hover --------------------------------------------------------------------------------
    const [hoverYear, setHoverYear] = useState<number | null>(null);
    const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
        const px = e.clientX - e.currentTarget.getBoundingClientRect().left - MARGIN.left;
        const yr = Math.floor(x.invert(px));
        setHoverYear(px >= 0 && px <= innerWidth && yr >= firstYear && yr <= lastYear ? yr : null);
    };
    const hoverTotal = hoverYear === null ? 0 : d3.sum(species, (sp) => countOf(sp, hoverYear));

    const summary = species
        .map((sp) => `${speciesInfo(sp).commonName}: ${formatCount(d3.sum(years, (yr) => countOf(sp, yr)))}`)
        .join(", ");

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            {/* The legend doubles as a way to preview a species on the map. */}
            <div className="flex flex-wrap gap-x-4 gap-y-1 px-3 pt-2">
                {species.map((sp) => (
                    <span
                        key={sp}
                        className="flex cursor-default items-center gap-1"
                        onMouseEnter={() => onPreviewSpecies(sp)}
                        onMouseLeave={() => onPreviewSpecies(null)}
                    >
                        <span className="inline-block h-3 w-3 rounded-full" style={{ background: speciesColor(sp) }} />
                        {speciesInfo(sp).commonName}
                    </span>
                ))}
            </div>

            <div ref={divRef} className="relative min-h-0 flex-1">
                {rows.length === 0 && dimensions.width > 0 && (
                    <p className="absolute inset-0 flex items-center justify-center text-gray-500 dark:text-gray-400">
                        No observations in this area.
                    </p>
                )}
                <svg
                    className="absolute inset-0 h-full w-full"
                    role="img"
                    aria-label={`Observations per year, ${firstYear} to ${lastYear}, in the counted area. Totals: ${summary}.`}
                    onPointerMove={onPointerMove}
                    onPointerLeave={() => setHoverYear(null)}
                >
                    <g transform={`translate(${MARGIN.left}, ${MARGIN.top})`}>
                        {fewRecordBands.map(([from, to]) => (
                            <g key={from}>
                                <rect
                                    x={x(from)}
                                    width={x(to) - x(from)}
                                    height={innerHeight}
                                    className="fill-chart-grid"
                                    opacity={0.35}
                                />
                                {x(to) - x(from) > 60 && (
                                    <text x={x(from) + 4} y={-6} fontSize={11} className="fill-chart-muted">
                                        few records
                                    </text>
                                )}
                            </g>
                        ))}

                        {yTicks.map((t) => (
                            <g key={t} transform={`translate(0, ${y(t)})`}>
                                <line x2={innerWidth} className="stroke-chart-grid" />
                                <text x={-6} dy="0.32em" textAnchor="end" fontSize={11} className="fill-chart-muted">
                                    {d3.format("~s")(t)}
                                </text>
                            </g>
                        ))}
                        <line y1={innerHeight} y2={innerHeight} x2={innerWidth} className="stroke-chart-axis" />
                        {yearTicks.map((yr) => (
                            <text
                                key={yr}
                                x={x(yr + 0.5)}
                                y={innerHeight + 18}
                                textAnchor="middle"
                                fontSize={11}
                                className="fill-chart-label"
                            >
                                {yr}
                            </text>
                        ))}

                        {hoverYear !== null && (
                            <line
                                x1={x(hoverYear + 0.5)}
                                x2={x(hoverYear + 0.5)}
                                y2={innerHeight}
                                className="stroke-chart-axis"
                            />
                        )}

                        {rows.length > 0 && species.map((sp) => {
                            const color = speciesColor(sp);
                            const lastCount = countOf(sp, lastYear);
                            return (
                                <g key={sp}>
                                    <path
                                        d={d3.line<number>((yr) => x(yr + 0.5), (yr) => y(countOf(sp, yr)))(years) ?? undefined}
                                        fill="none"
                                        stroke={color}
                                        strokeWidth={2}
                                        strokeLinejoin="round"
                                    />
                                    {years.map((yr) => (
                                        <circle
                                            key={yr}
                                            cx={x(yr + 0.5)}
                                            cy={y(countOf(sp, yr))}
                                            r={hoverYear === yr ? 4.5 : 3}
                                            fill={color}
                                            // A ring in the surface color keeps overlapping dots apart.
                                            className="stroke-white dark:stroke-gray-950"
                                            strokeWidth={1.5}
                                        />
                                    ))}
                                    {/* Direct label at the end of the line, in text ink. */}
                                    <text
                                        x={x(lastYear + 0.5) + 8}
                                        y={y(lastCount)}
                                        dy="0.32em"
                                        fontSize={11}
                                        className="fill-chart-label"
                                    >
                                        {shortName(sp)}
                                    </text>
                                </g>
                            );
                        })}

                        {/* On top, so drags anywhere on the plot select years. */}
                        <g ref={brushGroup} className="text-gray-900 dark:text-gray-100" />
                    </g>
                </svg>

                {hoverYear !== null && rows.length > 0 && (
                    <div
                        className="pointer-events-none absolute z-10 whitespace-nowrap rounded bg-white px-2 py-1 text-xs text-gray-900 shadow dark:bg-gray-800 dark:text-gray-100"
                        style={{
                            // Beside the crosshair, flipped to the left in the right half of the chart.
                            left: MARGIN.left + x(hoverYear + 0.5) + (x(hoverYear + 0.5) > innerWidth / 2 ? -8 : 8),
                            top: MARGIN.top,
                            transform: x(hoverYear + 0.5) > innerWidth / 2 ? "translateX(-100%)" : undefined
                        }}
                    >
                        <p className="font-semibold">{hoverYear}</p>
                        {species.map((sp) => {
                            const n = countOf(sp, hoverYear);
                            return (
                                <p key={sp} className="flex items-center gap-1">
                                    <span className="inline-block h-2 w-2 rounded-full" style={{ background: speciesColor(sp) }} />
                                    {speciesInfo(sp).commonName}: {formatCount(n)}
                                    {hoverTotal > 0 && (
                                        <span className="text-gray-500 dark:text-gray-400">({formatShare(n / hoverTotal)})</span>
                                    )}
                                </p>
                            );
                        })}
                        {fewRecordYears.has(hoverYear) && (
                            <p className="text-gray-500 dark:text-gray-400">Few records this year</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
