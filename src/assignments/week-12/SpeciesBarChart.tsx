import { useMemo, useState } from 'react';
import * as d3 from 'd3';
import { useDimensions } from '../../helpers/useDimensions';
import type { CottontailRow } from './types';
import { speciesColor, speciesInfo } from './species';
import type { Filter } from './filters';

interface BreakdownEntry {
    stateProvince: string;
    species: string;
    count: number;
}

// Rows missing a state or species don't tell us much, so leave them out.
const isKnown = (d: CottontailRow) => d.stateProvince !== "Unknown" && d.species !== "Unknown";

const MARGIN = { top: 16, right: 16, bottom: 40, left: 56 };
const MAX_BAR_WIDTH = 48;

// A bar with only its top (data end) corners rounded.
function barPath(x: number, y: number, width: number, height: number, radius: number) {
    const r = Math.min(radius, width / 2, height);
    return `M${x},${y + height}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + height}Z`;
}

interface SpeciesBarChartProps {
    // The observations to count: already narrowed by the page's filters and time range.
    rows: CottontailRow[];
    // Every observation, so states, species and the axis don't change as filters do.
    allData: CottontailRow[] | null;
    // A filter being previewed elsewhere on the page; a species preview dims the other species.
    preview: Filter | null;
    // The state whose trend the page is showing, picked by clicking its bars.
    selectedState: string | null;
    onSelectState: (state: string | null) => void;
}

// Observations per state, one bar per species. Clicking a state picks it for the trend panel.
export function SpeciesBarChart({ rows, allData, preview, selectedState, onSelectState }: SpeciesBarChartProps) {
    const { ref: divRef, dimensions } = useDimensions();
    const [hovered, setHovered] = useState<BreakdownEntry | null>(null);

    // The states, species and axis come from the whole dataset, so bars don't reorder, change
    // color, move or rescale as the filters and time range change.
    const categories = useMemo(() => {
        const known = (allData ?? []).filter(isKnown);
        const stateTotals = d3.rollup(known, (v) => v.length, (d) => d.stateProvince);
        const counts = d3.rollup(known, (v) => v.length, (d) => d.stateProvince, (d) => d.species);

        return {
            // States go from most to least observations; species alphabetically.
            states: Array.from(stateTotals.keys())
                .sort((a, b) => d3.descending(stateTotals.get(a)!, stateTotals.get(b)!)),
            species: Array.from(new Set(known.map((d) => d.species))).sort(d3.ascending),
            maxCount: d3.max(counts.values(), (bySpecies) => d3.max(bySpecies.values())) ?? 0
        };
    }, [allData]);

    const breakdown = useMemo(() => {
        const counts = d3.rollup(rows.filter(isKnown), (v) => v.length, (d) => d.stateProvince, (d) => d.species);
        const entries: BreakdownEntry[] = [];
        for (const stateProvince of categories.states) {
            for (const [sp, count] of counts.get(stateProvince) ?? []) {
                entries.push({ stateProvince, species: sp, count });
            }
        }
        return entries;
    }, [rows, categories]);

    const innerWidth = Math.max(0, dimensions.width - MARGIN.left - MARGIN.right);
    const innerHeight = Math.max(0, dimensions.height - MARGIN.top - MARGIN.bottom);

    const { x, xSpecies, y } = useMemo(() => {
        const x = d3.scaleBand()
            .domain(categories.states)
            .range([0, innerWidth])
            .paddingInner(0.2)
            .paddingOuter(0.1);

        // Every species keeps its slot even when filtered out, so bars stay where they are.
        // Cap the bar width so the marks stay thin on wide screens.
        const groupWidth = Math.min(x.bandwidth(), MAX_BAR_WIDTH * (categories.species.length || 1));
        const xSpecies = d3.scaleBand()
            .domain(categories.species)
            .range([(x.bandwidth() - groupWidth) / 2, (x.bandwidth() + groupWidth) / 2])
            .paddingInner(0.08);

        // Log scale so the small counts (2-6) are visible next to the large ones (4,000+).
        // Every count is at least 1, so bars start at y = 1.
        const y = d3.scaleLog()
            .domain([1, categories.maxCount || 10])
            .nice()
            .range([innerHeight, 0]);

        return { x, xSpecies, y };
    }, [categories, innerWidth, innerHeight]);

    // A species previewed from the filters or the trend legend highlights its bars.
    const previewSpecies = preview?.kind === "species" ? preview.species : null;

    const opacityOf = (d: BreakdownEntry) => {
        // A hovered bar highlights only itself; a previewed species highlights all of its bars.
        if (hovered ? hovered !== d : !!previewSpecies && previewSpecies !== d.species) return 0.25;
        // Other states step back while one is picked.
        if (selectedState && selectedState !== d.stateProvince) return 0.45;
        return 1;
    };

    const toggleState = (state: string) => onSelectState(selectedState === state ? null : state);

    return (
        <div ref={divRef} className="relative h-full min-h-64 w-full">
            <svg
                className="absolute inset-0 w-full h-full"
                role="img"
                aria-label="Cottontail observations by state and species. Click a state to show its trend."
            >
                <g transform={`translate(${MARGIN.left}, ${MARGIN.top})`}>
                    {y.ticks().filter((t) => Number.isInteger(Math.log10(t))).map((t) => (
                        <g key={t} transform={`translate(0, ${y(t)})`}>
                            <line x2={innerWidth} className="stroke-chart-grid" />
                            <text x={-8} dy="0.32em" textAnchor="end" fontSize={12} className="fill-chart-muted">
                                {d3.format(",")(t)}
                            </text>
                        </g>
                    ))}

                    {/* One click target per state, its whole column, behind the bars. */}
                    {categories.states.map((s) => (
                        <rect
                            key={s}
                            x={x(s)!}
                            width={x.bandwidth()}
                            height={innerHeight}
                            className={selectedState === s ? "fill-chart-grid" : "fill-transparent"}
                            opacity={selectedState === s ? 0.6 : 1}
                            cursor="pointer"
                            onClick={() => toggleState(s)}
                        />
                    ))}

                    {breakdown.map((d) => {
                        const bx = x(d.stateProvince)! + xSpecies(d.species)!;
                        const by = y(d.count);
                        return (
                            <path
                                key={`${d.stateProvince}-${d.species}`}
                                d={barPath(bx, by, xSpecies.bandwidth(), innerHeight - by, 4)}
                                fill={speciesColor(d.species)}
                                opacity={opacityOf(d)}
                                style={{ transition: "opacity 150ms" }}
                                cursor="pointer"
                                onMouseEnter={() => setHovered(d)}
                                onMouseLeave={() => setHovered(null)}
                                onClick={() => toggleState(d.stateProvince)}
                            />
                        );
                    })}

                    <line y1={innerHeight} y2={innerHeight} x2={innerWidth} className="stroke-chart-axis" />
                    {categories.states.map((s) => (
                        <text
                            key={s}
                            x={x(s)! + x.bandwidth() / 2}
                            y={innerHeight + 20}
                            textAnchor="middle"
                            fontSize={12}
                            fontWeight={selectedState === s ? 700 : 400}
                            className="fill-chart-label"
                            cursor="pointer"
                            onClick={() => toggleState(s)}
                        >
                            {s}
                        </text>
                    ))}
                </g>
            </svg>

            {hovered && (
                <div
                    className="absolute pointer-events-none whitespace-nowrap rounded bg-white px-2 py-1 text-sm text-black shadow dark:bg-gray-800 dark:text-gray-100"
                    style={{
                        left: MARGIN.left + x(hovered.stateProvince)! + xSpecies(hovered.species)! + xSpecies.bandwidth() / 2,
                        top: MARGIN.top + y(hovered.count),
                        transform: "translate(-50%, calc(-100% - 8px))"
                    }}
                >
                    <div>{hovered.stateProvince}</div>
                    <div>{speciesInfo(hovered.species).commonName}: {d3.format(",")(hovered.count)}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                        {selectedState === hovered.stateProvince ? "Click to stop showing its trend" : "Click to show this state's trend"}
                    </div>
                </div>
            )}
        </div>
    );
}
