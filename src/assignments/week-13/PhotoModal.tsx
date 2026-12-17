import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { formatLicense, observationUrl, photoUrl, type ObservationPhoto } from './photos';

// The full-resolution photo over the whole page. Closes on Escape, the close button, or a click
// outside the photo. Only photos of living cottontails are opened here, so the link to the
// observation needs no warning.
export function PhotoModal({ photo, onClose }: { photo: ObservationPhoto; onClose: () => void }) {
    const { observation, extension } = photo;
    const medium = photoUrl(observation.photoID, extension);
    const original = photoUrl(observation.photoID, extension, "original");
    // Originals can be several megabytes, so the (already loaded) medium size stands in until
    // the original arrives. If the original fails, the medium size stays.
    const [src, setSrc] = useState(medium);
    const closeButton = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const image = new Image();
        image.onload = () => setSrc(original);
        image.src = original;
        return () => {
            image.onload = null;
        };
    }, [original]);

    useEffect(() => {
        closeButton.current?.focus();
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key !== "Escape") return;
            // The app also toggles its sidebar on Escape. Listening in the capture phase runs this
            // first, so stopping the event here keeps that from happening too.
            e.stopPropagation();
            onClose();
        };
        window.addEventListener("keydown", onKeyDown, { capture: true });
        return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
    }, [onClose]);

    return createPortal(
        <div
            role="dialog"
            aria-modal="true"
            aria-label={`Photo of the observed ${observation.species}`}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-black/85 p-6"
            onClick={onClose}
        >
            <button
                ref={closeButton}
                type="button"
                aria-label="Close photo"
                className="absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-3xl leading-none text-white/80 hover:bg-white/10 hover:text-white"
                onClick={onClose}
            >
                ×
            </button>
            <img
                src={src}
                alt={`Photo of the observed ${observation.species}`}
                // Fills the available height, so the stand-in is the same size as the original.
                className="h-[calc(100vh-7rem)] max-w-full rounded-lg object-contain"
                onClick={(e) => e.stopPropagation()}
            />
            <p className="text-sm text-white/80" onClick={(e) => e.stopPropagation()}>
                <span className="italic">{observation.species}</span>
                {" · "}{observation.author}
                {observation.photoLicenseCode && ` · ${formatLicense(observation.photoLicenseCode)}`}
                {src === medium && " · loading full resolution…"}
                {" · "}
                <a
                    href={observationUrl(observation.occurrenceID)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-white underline decoration-white/50 underline-offset-2 hover:decoration-white"
                >
                    View on iNaturalist
                    {/* Opens in a new tab. An SVG, since some systems draw the ↗ character as an emoji. */}
                    <svg viewBox="0 0 12 12" aria-hidden="true" className="h-3 w-3 fill-none stroke-current stroke-[1.5] [stroke-linecap:round]">
                        <path d="M4 2h6v6M10 2L3 9" />
                    </svg>
                </a>
            </p>
        </div>,
        document.body
    );
}
