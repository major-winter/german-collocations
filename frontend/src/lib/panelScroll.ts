// Decision #90: after a tap, the opened panel can start far below the chip
// (a row of chips and other rows lie between). If its top is in the lower
// half of the screen, the page scrolls just enough to bring it into view.

/** True when the panel's top edge is below the middle of the viewport. */
export function panelNeedsScroll(panelTop: number, viewportHeight: number): boolean {
    return panelTop > viewportHeight / 2;
}
