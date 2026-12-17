interface PageIntroProps {
    // Whether "About this data" is expanded; other parts of the page can open it.
    aboutOpen: boolean;
    onAboutOpenChange: (open: boolean) => void;
}

// The question every view on the page helps answer, and what the data can and can't say.
export function PageIntro({ aboutOpen, onAboutOpenChange }: PageIntroProps) {
    return (
        <div className="text-sm">
            <p className="text-base font-medium">
                Where have Eastern and New England cottontails been observed, and how has that changed over time?
            </p>
            <details open={aboutOpen} onToggle={(e) => onAboutOpenChange(e.currentTarget.open)} className="mt-0.5">
                <summary className="w-fit cursor-pointer text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">
                    About this data
                </summary>
                <ul className="mt-1 max-w-3xl list-disc space-y-0.5 pl-5 text-gray-700 dark:text-gray-300">
                    <li>
                        These are citizen-science observations from iNaturalist. They show where people
                        happened to look and upload a sighting, not where cottontails live, and not how many there are.
                    </li>
                    <li>
                        The two species are very hard to tell apart in photos, so New England cottontails are
                        probably under-identified, and some "Eastern" records may be New England cottontails.
                    </li>
                    <li>
                        iNaturalist grew enormously after about 2015, so rising counts mostly reflect more people
                        using it. Earlier years have few records.
                    </li>
                </ul>
            </details>
        </div>
    );
}
