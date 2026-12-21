/**
 * Exclusive edge handoff: document scroll until top/bottom, then extra motion
 * becomes sheet overscroll (px). Native chrome maps that onto translate/scale.
 */
import {
    atDocumentBottom,
    atDocumentTop,
    overscrollProgress,
    shouldSnapBackTop,
} from './chapterNavMetrics'
import type { ChapterOverscrollConfig } from './protocol'

const EDGE_EPSILON_PX = 2
const SNAP_STEP_PX = 10

export class ChapterOverscrollSession {
    private _previousEnabled = false
    private _nextEnabled = false
    private _revealPx = 96
    private _minTopPx = 8
    private _topPx = 0
    private _bottomPx = 0
    private _lastY = 0
    private _consumed = false
    private _snapFrame = 0

    constructor(private readonly _onChange: (previous: number, next: number) => void) {}

    configure(config: ChapterOverscrollConfig | null) {
        this._cancelSnap()
        if (!config) {
            this._previousEnabled = false
            this._nextEnabled = false
            this._setOffsets(0, 0)
            return
        }
        this._previousEnabled = config.previous
        this._nextEnabled = config.next
        this._revealPx = config.revealPx
        this._minTopPx = config.minTopPx
        if (!config.previous) {
            this._topPx = 0
        }
        if (!config.next) {
            this._bottomPx = 0
        }
        this._emit()
    }

    reset() {
        this._cancelSnap()
        this._consumed = false
        this._setOffsets(0, 0)
    }

    onTouchStart(clientY: number) {
        this._cancelSnap()
        this._lastY = clientY
        this._consumed = false
    }

    /**
     * @returns true when this gesture owns the movement (caller should preventDefault).
     */
    onTouchMove(
        clientY: number,
        scrollY: number,
        viewportHeight: number,
        scrollHeight: number,
    ): boolean {
        const dy = clientY - this._lastY
        this._lastY = clientY
        if (dy === 0) {
            return this._topPx > 0 || this._bottomPx > 0
        }

        if (this._topPx > 0 || (this._previousEnabled && atDocumentTop(scrollY, EDGE_EPSILON_PX) && dy > 0)) {
            const nextTop = Math.min(this._revealPx, Math.max(0, this._topPx + dy))
            this._setOffsets(nextTop, 0)
            this._consumed = true
            return true
        }

        if (
            this._bottomPx > 0 ||
            (this._nextEnabled &&
                atDocumentBottom(scrollY, viewportHeight, scrollHeight, EDGE_EPSILON_PX) &&
                dy < 0)
        ) {
            const nextBottom = Math.min(this._revealPx, Math.max(0, this._bottomPx - dy))
            this._setOffsets(0, nextBottom)
            this._consumed = true
            return true
        }

        return false
    }

    onTouchEnd(): boolean {
        if (shouldSnapBackTop(this._topPx, this._minTopPx)) {
            this._animateTopToZero()
        }
        const consumed = this._consumed
        this._consumed = false
        return consumed
    }

    private _setOffsets(topPx: number, bottomPx: number) {
        this._topPx = topPx
        this._bottomPx = bottomPx
        this._emit()
    }

    private _emit() {
        this._onChange(
            overscrollProgress(this._topPx, this._revealPx),
            overscrollProgress(this._bottomPx, this._revealPx),
        )
    }

    private _animateTopToZero() {
        this._cancelSnap()
        const step = () => {
            this._topPx = Math.max(0, this._topPx - SNAP_STEP_PX)
            this._emit()
            if (this._topPx > 0) {
                this._snapFrame = requestAnimationFrame(step)
            } else {
                this._snapFrame = 0
            }
        }
        this._snapFrame = requestAnimationFrame(step)
    }

    private _cancelSnap() {
        if (this._snapFrame !== 0) {
            cancelAnimationFrame(this._snapFrame)
            this._snapFrame = 0
        }
    }
}
