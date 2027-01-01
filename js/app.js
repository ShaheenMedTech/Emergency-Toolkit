// ================================
// Emergency Toolkit
// ================================

// Dark mode
const themeToggle = document.getElementById("themeToggle");

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const dark = document.body.classList.toggle("dark-mode");

        try {
            localStorage.setItem("theme", dark ? "dark" : "light");
        } catch (error) {
            // Storage unavailable: the choice lasts until the page closes.
        }
    });
}

// ================================
// SEARCH
// ================================

const toolButtons = Array.from(document.querySelectorAll(".tool"));
const toolSearch = document.getElementById("toolSearch");

function filterTools() {

    const words = toolSearch.value.toLowerCase().split(/\s+/).filter(Boolean);

    toolButtons.forEach(button => {
        const text = `${button.textContent} ${button.dataset.keywords || ""}`.toLowerCase();
        button.hidden = !words.every(word => text.includes(word));
    });

    document.querySelectorAll(".group").forEach(group => {
        group.hidden = !group.querySelector(".tool:not([hidden])");
    });

    document.getElementById("noResults").hidden =
        toolButtons.some(button => !button.hidden);
    document.getElementById("noResultsQuery").textContent = toolSearch.value.trim();
}

function clearSearch() {
    toolSearch.value = "";
    filterTools();
    toolSearch.focus();
}

if (toolSearch) {

    toolSearch.addEventListener("input", filterTools);

    toolSearch.addEventListener("keydown", event => {

        // Open the result only when exactly one tool is left.
        if (event.key === "Enter") {
            const matches = toolButtons.filter(button => !button.hidden);
            if (matches.length === 1) matches[0].click();
        }

        if (event.key === "Escape" && toolSearch.value) {
            event.stopPropagation();
            event.preventDefault();
            clearSearch();
        }
    });

    document.getElementById("clearSearch").addEventListener("click", clearSearch);
}

// ================================
// OPEN TOOL
// Every tool appends its own dialog to <body>. On wide screens it sits
// beside the list, so the list must stay usable while a tool is open.
// ================================

const sideBySide = window.matchMedia("(min-width: 1100px)");
let currentTool = null;

function openDialogs() {
    return Array.from(document.querySelectorAll('[role="dialog"]'));
}

function updateOpenTool() {

    const dialogs = openDialogs();
    const wasOpen = document.body.classList.contains("tool-open");

    document.body.classList.toggle("tool-open", dialogs.length > 0);

    dialogs.forEach(dialog => {
        dialog.parentElement.classList.add("tool-overlay");
        dialog.setAttribute("aria-modal", String(!sideBySide.matches));
    });

    toolButtons.forEach(button => {
        if (dialogs.length && button === currentTool) {
            button.setAttribute("aria-current", "true");
        } else {
            button.removeAttribute("aria-current");
        }
    });

    // The list changes layout when a tool opens or closes: keep its button in view.
    if (sideBySide.matches && currentTool && wasOpen !== dialogs.length > 0) {
        currentTool.scrollIntoView({ block: "nearest" });
    }
}

// Runs before the button's own onclick: close the open tool through its
// close button, so its listeners are removed, then open the next one.
document.addEventListener("click", event => {

    const button = event.target.closest?.(".tool");

    if (!button) return;

    openDialogs().forEach(dialog => {
        dialog.querySelector('button[id^="close"]')?.click();
    });

    currentTool = button;
    button.focus();

}, true);

// Side by side, Tab moves through the whole page instead of staying in the tool.
window.addEventListener("keydown", event => {
    if (event.key === "Tab" && sideBySide.matches) {
        event.stopPropagation();
    }
}, true);

new MutationObserver(updateOpenTool).observe(document.body, { childList: true });
sideBySide.addEventListener("change", updateOpenTool);

// ================================
// SHARED MODAL ACCESSIBILITY
// ================================

function setupAccessibleModal(modal, options = {}) {

    const dialog =
        options.dialog ||
        modal.querySelector('[role="dialog"]');

    const closeButton =
        options.closeButton ||
        dialog?.querySelector("button");

    if (!modal || !dialog || !closeButton) {

        console.warn(
            "Accessible modal setup skipped:",
            {
                modal,
                dialog,
                closeButton
            }
        );

        return () => {};
    }


    const previousFocus = document.activeElement;


    function getFocusableElements() {

        return Array.from(
            dialog.querySelectorAll(
                'button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])'
            )
        ).filter(element =>
            !element.disabled &&
            element.offsetParent !== null
        );
    }


    function handleKeydown(event) {

        if (event.key === "Escape") {

            event.preventDefault();

            if (typeof options.onEscape === "function") {
                options.onEscape();
            }

            return;
        }


        if (event.key !== "Tab") {
            return;
        }


        const focusable =
            getFocusableElements();


        if (!focusable.length) {

            event.preventDefault();
            closeButton.focus();

            return;
        }


        const first = focusable[0];

        const last =
            focusable[focusable.length - 1];


        if (
            event.shiftKey &&
            document.activeElement === first
        ) {

            event.preventDefault();
            last.focus();

        }
        else if (
            !event.shiftKey &&
            document.activeElement === last
        ) {

            event.preventDefault();
            first.focus();
        }
    }


    document.addEventListener(
        "keydown",
        handleKeydown
    );


    closeButton.focus();


    function cleanupAccessibleModal() {

        document.removeEventListener(
            "keydown",
            handleKeydown
        );


        if (
            previousFocus &&
            typeof previousFocus.focus === "function" &&
            document.contains(previousFocus)
        ) {
            previousFocus.focus();
        }
    }


    return cleanupAccessibleModal;
}
