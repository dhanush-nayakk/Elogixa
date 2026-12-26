import React, { useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';

const SIZES = { small: 'max-w-xl', medium: 'max-w-3xl', large: 'max-w-5xl' };

// Native modal dialog: the browser handles focus trapping, Escape and returning focus.
// Mount it to open, unmount it to close.
const Dialog = ({ title, onClose, closeOnBackdrop = false, size = 'small', children }) => {
    const ref = useRef(null);

    // Layout effect: close() must run while the dialog is still in the page, or focus isn't returned.
    useLayoutEffect(() => {
        const dialog = ref.current;
        dialog.showModal();
        dialog.querySelector('input')?.focus();
        return () => dialog.close();
    }, []);

    return (
        <dialog
            ref={ref}
            data-lenis-prevent="" // the dialog scrolls itself, not the page behind it
            aria-labelledby="dialog-title"
            className={`site-dialog ${SIZES[size]}`}
            onCancel={(e) => {
                // A file input also fires a bubbling "cancel" when its picker is dismissed.
                if (e.target !== e.currentTarget) return;
                e.preventDefault();
                onClose();
            }}
            onMouseDown={(e) => {
                if (closeOnBackdrop && e.target === e.currentTarget) onClose();
            }}
        >
            <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-6 mb-6">
                    <h2 id="dialog-title" className="display text-3xl">{title}</h2>
                    <button type="button" onClick={onClose} aria-label="Close" className="p-2 -mt-1 -mr-2 cursor-pointer hover:bg-subtle">
                        <X size={22} aria-hidden="true" />
                    </button>
                </div>
                {children}
            </div>
        </dialog>
    );
};

export default Dialog;
