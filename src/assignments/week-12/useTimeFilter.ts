import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import type { CottontailRow } from './types';
import { monthIndex, type MonthRange } from './time';
import type { TimeRangeSliderProps } from './TimeRangeSlider';

// How often a moving range is applied to the data while it's being dragged.
const APPLY_INTERVAL = 120;

// A month-range filter over the observations. Each caller keeps its own range.
// Returns the rows inside the range, and the props for a <TimeRangeSlider> that controls it
// (null until the data has loaded). The range itself is also returned, for other controls
// (like a brushed chart) that edit the same range.
export function useTimeFilter(data: CottontailRow[] | null) {
    // null means the full date range; set once the slider is first moved.
    const [range, setRange] = useState<MonthRange | null>(null);
    const [appliedRange, setAppliedRange] = useState<MonthRange | null>(null);

    // The slider spans the earliest to latest month in the whole dataset.
    const extent = useMemo<MonthRange | null>(() => {
        const [min, max] = d3.extent(data ?? [], monthIndex);
        return min === undefined || max === undefined ? null : [min, max];
    }, [data]);

    // Re-clustering 16k points on every slider step would stall the map, so while the range is
    // moving it's applied at most every APPLY_INTERVAL ms. The map still follows along as it
    // moves, and the last value is always applied.
    const lastApplied = useRef(0);
    useEffect(() => {
        const wait = Math.max(0, lastApplied.current + APPLY_INTERVAL - performance.now());
        const timeout = setTimeout(() => {
            lastApplied.current = performance.now();
            setAppliedRange(range);
        }, wait);
        return () => clearTimeout(timeout);
    }, [range]);

    const filtered = useMemo(() => {
        if (!data || !appliedRange) return data;
        const [lo, hi] = appliedRange;
        return data.filter((d) => monthIndex(d) >= lo && monthIndex(d) <= hi);
    }, [data, appliedRange]);

    const timeSlider: TimeRangeSliderProps | null =
        extent && { extent, range: range ?? extent, onRangeChange: setRange };

    return { filtered, timeSlider, extent, range: range ?? extent, setRange };
}
