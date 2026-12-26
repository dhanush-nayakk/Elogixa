// Google's chat widget keeps its parts in shadow roots, which the site's stylesheet can't reach.
// These rules are added inside each part. If Google renames something, that part just falls back to its default look.
// The site's colour variables work in here, so the chat follows light and dark mode.

const FONT = "'Archivo Variable', Archivo, sans-serif";

// The three logo triangles, on the charcoal title bar.
const LOGO_MARK = `url("data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="400 0 650 735"><path fill="#fff" d="M690 360 970 155 655 10z"/><path fill="#f5b61b" d="M408 485 668 540 587 285z"/><path fill="#44b649" d="M668 725 1040 655 800 370z"/></svg>',
)}")`;

const NEW_TAB_ICON = `url("data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M19 19H5V5h7V3H3v18h18v-9h-2zM14 3v2h3.6l-9.9 9.9 1.4 1.4L19 6.4V10h2V3z"/></svg>',
)}")`;

const FOCUS = `
    :is(.focus-outline, .focus-outline-round, .focus-outline-contrast):focus-visible::before { border-radius: 0; border-width: 2px; }
`;

const STYLES = {
    'df-messenger': `
        ${FOCUS}
        .df-messenger-wrapper { font-family: ${FONT}; }
        button#widgetIcon { border-radius: 0; box-shadow: none; background: #f5b61b; }
        button#widgetIcon:focus-visible::after { border-radius: 0; }
        button#widgetIcon div #closeSvg { fill: #262626; }
    `,
    'df-messenger-chat': `
        .chat-wrapper { border-radius: 0; background: var(--surface); }
        @media (width > 500px) {
            .chat-wrapper { bottom: 92px; width: 390px; }
            .chat-wrapper.chat-open { height: min(600px, 100dvh - 180px); outline: 1px solid var(--field-line); }
        }
    `,
    'df-messenger-titlebar': `
        ${FOCUS}
        .title-wrapper { height: 64px; padding-left: 20px; border-radius: 0; box-shadow: none; font-family: ${FONT}; }
        .title-wrapper h2 { display: flex; align-items: center; gap: 12px; font-size: 20px; font-weight: 700; font-stretch: 112%; letter-spacing: -0.01em; }
        .title-wrapper h2::after { content: ''; order: -1; width: 28px; height: 32px; background: ${LOGO_MARK} center / contain no-repeat; }
        /* The widget focuses its title when it opens, which would always show a ring around it. */
        .title-wrapper h2:focus-visible::before { display: none; }
    `,
    'df-message-list': `
        #messageList { padding: 20px; scrollbar-width: thin; }
        #messageList .message { padding: 11px 15px; border-radius: 0; font-family: ${FONT}; font-size: 16px; line-height: 1.5; }
        #messageList df-message:not([isbot]) { align-self: flex-end; }
        #messageList .message.bot-message { margin-right: 36px; }
        #messageList .message.user-message { margin-left: 36px; background: var(--panel); color: #fff; }
        #messageList #typing { font-size: 16px; }
        .error { font-family: ${FONT}; font-size: 15px; }
    `,
    'df-chips': `
        ${FOCUS}
        .df-chips-wrapper { padding: 14px 0 0; }
        .df-chips-wrapper .chip { height: auto; margin: 0 8px 8px 0; padding: 0; border: 1px solid var(--primary); border-radius: 0; background: transparent; box-shadow: none; }
        .df-chips-wrapper .chip:hover { background: #f5b61b; border-color: #f5b61b; }
        .df-chips-wrapper :is(a, button) { padding: 9px 14px; color: var(--primary); font-family: ${FONT}; font-size: 15px; font-weight: 500; }
        .df-chips-wrapper a { align-items: center; }
        .df-chips-wrapper a[href]::after { background: currentColor; mask: ${NEW_TAB_ICON} center / contain no-repeat; }
        .df-chips-wrapper .chip:hover :is(a, button) { color: #262626; }
    `,
    'df-messenger-user-input': `
        ${FOCUS}
        .input-container, .input-container input { border-radius: 0; }
        .input-box-wrapper { height: 60px; background: var(--surface); border-top: 1px solid var(--field-line); font-family: ${FONT}; }
        /* 16px stops iPhones zooming in when the field is tapped. */
        .input-container input { height: 100%; padding-left: 20px; background: transparent; font-family: ${FONT}; font-size: 16px; }
        .input-box-wrapper.show-focus::after { border-radius: 0; border-width: 2px; pointer-events: none; }
        #sendIcon:hover { fill: var(--primary); }
    `,
};

const sheets = {};
const sheetFor = (name) => {
    if (!sheets[name]) {
        sheets[name] = new CSSStyleSheet();
        sheets[name].replaceSync(STYLES[name]);
    }
    return sheets[name];
};

// Styles every part of the widget and keeps watching for new ones: it rebuilds its panel each time it opens.
// Returns a function that stops watching.
export const styleChat = (messenger) => {
    const watchedRoots = new WeakSet();
    let isStopped = false;

    const visit = (element) => {
        const root = element.shadowRoot;
        if (!root) return;
        if (!watchedRoots.has(root)) {
            watchedRoots.add(root);
            if (STYLES[element.localName]) {
                root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheetFor(element.localName)];
            }
            observer.observe(root, { childList: true, subtree: true });
        }
        root.querySelectorAll('*').forEach(visit);
    };
    const observer = new MutationObserver(() => visit(messenger));

    customElements.whenDefined(messenger.localName).then(() => {
        if (!isStopped) visit(messenger);
    });

    return () => {
        isStopped = true;
        observer.disconnect();
    };
};
