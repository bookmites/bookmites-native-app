import {
    atDocumentBottom,
    atDocumentTop,
    chapterSheetWidthScale,
    overscrollProgress,
    scrollEdgesFromMetrics,
    shouldSnapBackTop,
} from './chapterNavMetrics'

describe('chapterNavMetrics', () => {
    it('maps pull distance onto 0–1 reveal', () => {
        expect(overscrollProgress(0, 96)).toBe(0)
        expect(overscrollProgress(48, 96)).toBe(0.5)
        expect(overscrollProgress(96, 96)).toBe(1)
        expect(overscrollProgress(200, 96)).toBe(1)
        expect(overscrollProgress(10, 0)).toBe(0)
    })

    it('snaps back at top only under the minimum pull', () => {
        expect(shouldSnapBackTop(4, 8)).toBe(true)
        expect(shouldSnapBackTop(8, 8)).toBe(false)
        expect(shouldSnapBackTop(0, 8)).toBe(false)
        expect(shouldSnapBackTop(40, 8)).toBe(false)
    })

    it('interpolates sheet width toward 90%', () => {
        expect(chapterSheetWidthScale(0, 0.9)).toBe(1)
        expect(chapterSheetWidthScale(1, 0.9)).toBe(0.9)
        expect(chapterSheetWidthScale(0.5, 0.9)).toBeCloseTo(0.95)
    })

    it('detects document edges with a small epsilon', () => {
        expect(atDocumentTop(0, 2)).toBe(true)
        expect(atDocumentTop(1.5, 2)).toBe(true)
        expect(atDocumentTop(8, 2)).toBe(false)
        expect(atDocumentBottom(0, 800, 800, 2)).toBe(true)
        expect(atDocumentBottom(0, 800, 1200, 2)).toBe(false)
        expect(atDocumentBottom(400, 800, 1200, 2)).toBe(true)
    })

    it('treats a viewport-tall chapter as both top and bottom', () => {
        expect(atDocumentTop(0, 2) && atDocumentBottom(0, 800, 800, 2)).toBe(true)
    })

    it('does not treat an unknown viewport as an edge', () => {
        expect(scrollEdgesFromMetrics(0, 0, 1200, 2)).toEqual({ atTop: false, atBottom: false })
    })
})
