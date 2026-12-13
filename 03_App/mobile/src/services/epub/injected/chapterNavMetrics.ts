/** Pure chapter-nav overscroll math. Gesture code lives in `reader.ts`. */

export function clamp01(value: number): number {
    if (value <= 0) {
        return 0
    }
    if (value >= 1) {
        return 1
    }
    return value
}

export function overscrollProgress(offsetPx: number, revealPx: number): number {
    if (revealPx <= 0) {
        return 0
    }
    return clamp01(offsetPx / revealPx)
}

/** Top edge: release below this pull snaps the sheet back. */
export function shouldSnapBackTop(offsetPx: number, minOverscrollPx: number): boolean {
    return offsetPx > 0 && offsetPx < minOverscrollPx
}

export function chapterSheetWidthScale(progress: number, minScale: number): number {
    return 1 + (minScale - 1) * clamp01(progress)
}

export function atDocumentTop(scrollY: number, epsilonPx: number): boolean {
    return scrollY <= epsilonPx
}

export function atDocumentBottom(
    scrollY: number,
    viewportHeight: number,
    scrollHeight: number,
    epsilonPx: number,
): boolean {
    return scrollY + viewportHeight >= scrollHeight - epsilonPx
}

export function documentScrollTop(doc: Document, win: Window): number {
    const visual = win.visualViewport
    return Math.max(
        doc.scrollingElement?.scrollTop ?? 0,
        doc.documentElement.scrollTop,
        doc.body?.scrollTop ?? 0,
        win.scrollY || 0,
        win.pageYOffset || 0,
        visual?.pageTop ?? 0,
    )
}

export function documentViewportHeight(doc: Document, win: Window): number {
    const visualHeight = win.visualViewport?.height
    if (visualHeight && visualHeight > 0) {
        return visualHeight
    }
    const client = doc.documentElement.clientHeight
    if (client > 0) {
        return client
    }
    return win.innerHeight || 0
}

export function documentScrollHeight(doc: Document): number {
    return Math.max(
        doc.scrollingElement?.scrollHeight ?? 0,
        doc.documentElement.scrollHeight,
        doc.body?.scrollHeight ?? 0,
    )
}

export function scrollEdgesFromMetrics(
    scrollY: number,
    viewportHeight: number,
    scrollHeight: number,
    epsilonPx: number,
): { atTop: boolean; atBottom: boolean } {
    if (viewportHeight <= 0) {
        return { atTop: false, atBottom: false }
    }
    return {
        atTop: atDocumentTop(scrollY, epsilonPx),
        atBottom: atDocumentBottom(scrollY, viewportHeight, scrollHeight, epsilonPx),
    }
}
