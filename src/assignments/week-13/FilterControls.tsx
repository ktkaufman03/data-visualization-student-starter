import type { ReactNode } from 'react';
import * as d3 from 'd3';
import { isGenusOnly, speciesColor, speciesInfo } from './species';
import { BADGE_URLS } from './badges';
import { TRAITS, filterKey, type Filter, type Trait } from './filters';
import { TimeRangeSlider, type TimeRangeSliderProps } from './TimeRangeSlider';

interface LegendToggleProps {
    pressed: boolean;
    onClick: () => void;
    // Hovering (or focusing) an entry previews its filter in the main view.
    onPreview: (previewing: boolean) => void;
    children: ReactNode;
}

// Legend entries double as filter toggles; a pressed one is highlighted.
function LegendToggle({ pressed, onClick, onPreview, children }: LegendToggleProps) {
    return (
        <button
            type="button"
            aria-pressed={pressed}
            title={pressed ? "Remove this filter" : "Filter to this"}
            onMouseEnter={() => onPreview(true)}
            onMouseLeave={() => onPreview(false)}
            onFocus={() => onPreview(true)}
            onBlur={() => onPreview(false)}
            // The negative margins cancel the padding, so the pill's highlight doesn't make the
            // row taller (or wider) than plain text.
            className={`-mx-1.5 -my-0.5 flex cursor-pointer items-center gap-1 rounded-full px-1.5 py-0.5 ${
                pressed
                    ? "bg-gray-200 ring-1 ring-gray-400 dark:bg-gray-700 dark:ring-gray-500"
                    : "hover:bg-gray-100 dark:hover:bg-gray-800"
            }`}
            onClick={onClick}
        >
            {children}
        </button>
    );
}

interface FilterControlsProps {
    // Every species in the data, in legend order.
    species: string[];
    filters: Filter[];
    onToggle: (filter: Filter) => void;
    onPreview: (filter: Filter, previewing: boolean) => void;
    // How many observations the filters and time range leave, out of how many in all.
    shown: number;
    total: number;
    timeSlider: TimeRangeSliderProps | null;
}

const formatCount = d3.format(",");

// The filters and time range shared by every view, with the count of what they leave.
export function FilterControls({ species, filters, onToggle, onPreview, shown, total, timeSlider }: FilterControlsProps) {
    const isActive = (f: Filter) => filters.some((g) => filterKey(g) === filterKey(f));
    const totalText = formatCount(total);

    return (
        <div className="flex flex-col gap-y-1 text-sm">
            <span>
                {/* As wide as the total, so the text after it stays put as the count changes.
                    Left-aligned, so the line starts flush with the rows below. */}
                <span className="inline-block tabular-nums" style={{ minWidth: `${totalText.length}ch` }}>
                    {formatCount(shown)}
                </span>
                {" "}of {totalText} observations
            </span>
            {/* One labeled row per control, with the labels in their own column so every
                row's contents start at the same place. */}
            <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1">
                <span className="text-gray-600 dark:text-gray-400">Species:</span>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    {species.map((sp) => {
                        const f: Filter = { kind: "species", species: sp };
                        return (
                            <LegendToggle key={sp} pressed={isActive(f)} onClick={() => onToggle(f)} onPreview={(p) => onPreview(f, p)}>
                                <span className="inline-block w-3 h-3 rounded-full" style={{ background: speciesColor(sp) }} />
                                {speciesInfo(sp).commonName}
                                {!isGenusOnly(sp) && <i className="text-gray-500 dark:text-gray-400">{sp}</i>}
                            </LegendToggle>
                        );
                    })}
                </div>
                <span className="text-gray-600 dark:text-gray-400">Traits:</span>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    {(Object.keys(TRAITS) as Trait[]).map((trait) => {
                        const f: Filter = { kind: "trait", trait };
                        return (
                            <LegendToggle key={trait} pressed={isActive(f)} onClick={() => onToggle(f)} onPreview={(p) => onPreview(f, p)}>
                                <img src={BADGE_URLS[trait]} alt="" className="h-[13px] w-[13px]" />
                                <span className="text-gray-600 dark:text-gray-400">{TRAITS[trait].label}</span>
                            </LegendToggle>
                        );
                    })}
                </div>
                {timeSlider && (
                    <>
                        <span className="text-gray-600 dark:text-gray-400">Time:</span>
                        <TimeRangeSlider {...timeSlider} />
                    </>
                )}
            </div>
        </div>
    );
}
