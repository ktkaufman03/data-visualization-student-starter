import { useId } from 'react';

// The project's mark: a sitting cottontail, facing right, with its white tail.
function CottontailMark({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
            <g className="fill-[#8b6b4a] dark:fill-[#c9a882]">
                <ellipse cx="40" cy="13" rx="3.5" ry="10" transform="rotate(-12 40 13)" />
                <ellipse cx="47" cy="12" rx="3.5" ry="10" transform="rotate(10 47 12)" />
                <ellipse cx="28" cy="42" rx="18" ry="14" />
                <circle cx="44" cy="29" r="10" />
                <ellipse cx="31" cy="55" rx="10" ry="3.5" />
            </g>
            <circle cx="47.5" cy="27" r="1.6" className="fill-gray-900" />
            <circle cx="11" cy="39" r="6" className="fill-white stroke-[#8b6b4a] dark:stroke-[#c9a882]" strokeWidth="1.5" />
        </svg>
    );
}

// What the data can and can't say: a short title for the chips, and the full explanation.
const CAVEATS = [
    {
        title: "Citizen science, not a census",
        text: "These are citizen-science observations from iNaturalist. They show where people happened to " +
            "look and upload a sighting, not where cottontails live, and not how many there are."
    },
    {
        title: "The two species look alike",
        text: "The two species are very hard to tell apart in photos, so New England cottontails are probably " +
            "under-identified, and some \"Eastern\" records may be New England cottontails."
    },
    {
        title: "iNaturalist grew after 2015",
        text: "iNaturalist grew enormously after about 2015, so rising counts mostly reflect more people using " +
            "it. Earlier years have few records."
    }
];

interface PageIntroProps {
    // Whether "About this data" is expanded; other parts of the page can open it.
    aboutOpen: boolean;
    onAboutOpenChange: (open: boolean) => void;
}

// The project's banner: its name, the question every view helps answer, and what the data can
// and can't say. The caveats are always visible as short chips; clicking one shows them in full.
export function PageIntro({ aboutOpen, onAboutOpenChange }: PageIntroProps) {
    const detailsId = useId();
    const toggle = () => onAboutOpenChange(!aboutOpen);

    return (
        <section className="rounded-2xl border border-emerald-900/10 bg-gradient-to-br from-emerald-50 via-stone-50 to-stone-100 px-5 py-3 dark:border-white/10 dark:from-emerald-950/70 dark:via-gray-900 dark:to-stone-900">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <div className="flex items-center gap-4">
                    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white/80 shadow-sm ring-1 ring-emerald-900/10 dark:bg-white/10 dark:ring-white/10">
                        <CottontailMark className="h-11 w-11" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-emerald-950 dark:text-emerald-50">
                            Cottontail Counting
                        </h1>
                        <p className="text-base text-gray-700 dark:text-gray-300">
                            Where have Eastern and New England cottontails been observed, and how has that changed over time?
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-medium text-gray-600 dark:text-gray-400">About this data:</span>
                    {CAVEATS.map((c) => (
                        <button
                            key={c.title}
                            type="button"
                            aria-expanded={aboutOpen}
                            aria-controls={detailsId}
                            onClick={toggle}
                            className="flex cursor-pointer items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-gray-800 shadow-sm ring-1 ring-emerald-900/10 hover:bg-white dark:bg-white/10 dark:text-gray-100 dark:ring-white/10 dark:hover:bg-white/15"
                        >
                            <span
                                aria-hidden="true"
                                className="grid h-4 w-4 place-items-center rounded-full bg-emerald-700 text-[10px] font-bold leading-none text-white dark:bg-emerald-400 dark:text-emerald-950"
                            >
                                i
                            </span>
                            {c.title}
                        </button>
                    ))}
                </div>
            </div>

            {aboutOpen && (
                <div id={detailsId} className="mt-3 border-t border-emerald-900/10 pt-3 text-sm dark:border-white/10">
                    <ul className="grid gap-x-6 gap-y-2 text-gray-700 md:grid-cols-3 dark:text-gray-300">
                        {CAVEATS.map((c) => (
                            <li key={c.title}>
                                <span className="font-semibold text-gray-900 dark:text-gray-100">{c.title}. </span>
                                {c.text}
                            </li>
                        ))}
                    </ul>
                    <button
                        type="button"
                        onClick={() => onAboutOpenChange(false)}
                        className="mt-2 cursor-pointer text-xs text-gray-600 underline underline-offset-2 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
                    >
                        Hide details
                    </button>
                </div>
            )}
        </section>
    );
}
