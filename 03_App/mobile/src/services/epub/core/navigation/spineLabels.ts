import { DOMParser, type Document, type Element } from '@xmldom/xmldom'

import type { Epub } from '../epub'
import { joinPath } from '../util/string'
import type { Package } from '../models'

const OPF_NS = 'http://www.idpf.org/2007/ops'
const NCX_NS = 'http://www.daisy.org/z3998/authoring/2005-05/'
export function normalizeManifestHref(opfDirectory: string, href: string): string {
    const withoutFragment = href.split('#')[0]?.trim() ?? ''
    if (!withoutFragment) {
        return ''
    }
    const base = opfDirectory.replace(/\/+$/, '')
    const combined = base ? joinPath(base, withoutFragment) : withoutFragment.replace(/^\/+/, '')
    return combined.replace(/\\/g, '/')
}

export function spineIndexForManifestHref(
    pkg: Package,
    opfDirectory: string,
    href: string,
): number | undefined {
    const normalized = normalizeManifestHref(opfDirectory, href)
    if (!normalized) {
        return undefined
    }
    const idByHref = new Map<string, string>()
    for (const item of pkg.manifest.item) {
        const itemPath = normalizeManifestHref(opfDirectory, item.href)
        idByHref.set(itemPath, item.id)
    }
    const id = idByHref.get(normalized)
    if (!id) {
        return undefined
    }
    const index = pkg.spine.itemref.findIndex((ref) => ref.idref === id)
    return index >= 0 ? index : undefined
}

function linkText(element: Element | null): string {
    return element?.textContent?.replace(/\s+/g, ' ').trim() ?? ''
}

function collectTocLinksFromNav(navRoot: Element): { href: string; label: string }[] {
    const out: { href: string; label: string }[] = []
    const anchors = navRoot.getElementsByTagName('a')
    for (let i = 0; i < anchors.length; i++) {
        const anchor = anchors.item(i)
        if (!anchor) {
            continue
        }
        const href = anchor.getAttribute('href')?.trim()
        if (!href || href.startsWith('http:') || href.startsWith('https:')) {
            continue
        }
        const label = linkText(anchor)
        if (label) {
            out.push({ href, label })
        }
    }
    return out
}

export function parseNavDocumentToc(xhtml: string): { href: string; label: string }[] {
    const doc = new DOMParser().parseFromString(xhtml, 'text/xml')
    const navByType = doc.getElementsByTagNameNS(OPF_NS, 'nav')
    let tocNav: Element | null = null
    for (let i = 0; i < navByType.length; i++) {
        const nav = navByType.item(i)
        if (!nav) {
            continue
        }
        const type = nav.getAttribute('epub:type') ?? nav.getAttribute('type') ?? ''
        if (type.split(/\s+/).includes('toc')) {
            tocNav = nav
            break
        }
    }
    if (!tocNav) {
        const byId = doc.getElementById('toc')
        if (byId) {
            tocNav = byId
        }
    }
    if (!tocNav) {
        const navs = doc.getElementsByTagName('nav')
        if (navs.length > 0) {
            tocNav = navs.item(0)
        }
    }
    return tocNav ? collectTocLinksFromNav(tocNav) : []
}

function collectNcxNavPoints(ncxXml: string): { href: string; label: string }[] {
    const doc = new DOMParser().parseFromString(ncxXml, 'text/xml')
    const points = doc.getElementsByTagNameNS(NCX_NS, 'navPoint')
    if (points.length === 0) {
        const fallback = doc.getElementsByTagName('navPoint')
        const out: { href: string; label: string }[] = []
        for (let i = 0; i < fallback.length; i++) {
            const point = fallback.item(i)
            if (!point) {
                continue
            }
            const content = point.getElementsByTagName('content').item(0)
            const labelEl =
                point.getElementsByTagName('navLabel').item(0)?.getElementsByTagName('text').item(0) ??
                point.getElementsByTagName('text').item(0)
            const href = content?.getAttribute('src')?.trim()
            const label = linkText(labelEl)
            if (href && label) {
                out.push({ href, label })
            }
        }
        return out
    }
    const out: { href: string; label: string }[] = []
    for (let i = 0; i < points.length; i++) {
        const point = points.item(i)
        if (!point) {
            continue
        }
        const content = point.getElementsByTagNameNS(NCX_NS, 'content').item(0)
        const labelEl =
            point.getElementsByTagNameNS(NCX_NS, 'navLabel').item(0)?.getElementsByTagNameNS(NCX_NS, 'text').item(0) ??
            point.getElementsByTagNameNS(NCX_NS, 'text').item(0)
        const href = content?.getAttribute('src')?.trim()
        const label = linkText(labelEl)
        if (href && label) {
            out.push({ href, label })
        }
    }
    return out
}

function navLabelsFromTocEntries(
    pkg: Package,
    opfDirectory: string,
    entries: { href: string; label: string }[],
): Map<number, string> {
    const map = new Map<number, string>()
    for (const entry of entries) {
        const index = spineIndexForManifestHref(pkg, opfDirectory, entry.href)
        if (index === undefined || map.has(index)) {
            continue
        }
        map.set(index, entry.label)
    }
    return map
}

function firstHeadingText(doc: Document): string | undefined {
    const tags = ['h1', 'h2', 'h3']
    for (const tag of tags) {
        const nodes = doc.getElementsByTagName(tag)
        for (let i = 0; i < nodes.length; i++) {
            const text = linkText(nodes.item(i))
            if (text) {
                return text
            }
        }
    }
    return undefined
}

function fallbackLabelFromHtml(html: string, spineIndex: number): string {
    const doc = new DOMParser().parseFromString(html, 'text/xml')
    const title = doc.getElementsByTagName('title').item(0)
    const titleText = linkText(title)
    if (titleText) {
        return titleText
    }
    const heading = firstHeadingText(doc)
    if (heading) {
        return heading
    }
    return `Section ${spineIndex + 1}`
}

function findNavManifestHref(pkg: Package): string | undefined {
    for (const item of pkg.manifest.item) {
        const props = item.properties?.split(/\s+/).filter(Boolean) ?? []
        if (props.includes('nav')) {
            return item.href
        }
    }
    return undefined
}

function findNcxManifestHref(pkg: Package): string | undefined {
    for (const item of pkg.manifest.item) {
        if (item.mediaType === 'application/x-dtbncx+xml') {
            return item.href
        }
    }
    return undefined
}

/** One display label per spine item — TOC/NCX first, then per-document fallbacks. */
export async function buildSpineLabels(epub: Epub): Promise<string[]> {
    const pkg = epub.package
    const opfDir = epub.oebpsPath
    const count = pkg.spine.itemref.length
    const navFromToc = new Map<number, string>()

    const navHref = findNavManifestHref(pkg)
    if (navHref) {
        const xhtml = await epub.readOebpsFile(navHref)
        if (xhtml) {
            const entries = parseNavDocumentToc(xhtml)
            for (const [index, label] of navLabelsFromTocEntries(pkg, opfDir, entries)) {
                navFromToc.set(index, label)
            }
        }
    }

    if (navFromToc.size === 0) {
        const ncxHref = findNcxManifestHref(pkg)
        if (ncxHref) {
            const ncxXml = await epub.readOebpsFile(ncxHref)
            if (ncxXml) {
                const entries = collectNcxNavPoints(ncxXml)
                for (const [index, label] of navLabelsFromTocEntries(pkg, opfDir, entries)) {
                    navFromToc.set(index, label)
                }
            }
        }
    }

    const labels: string[] = []
    for (let index = 0; index < count; index += 1) {
        const fromNav = navFromToc.get(index)
        if (fromNav) {
            labels.push(fromNav)
            continue
        }
        const html = await epub.spineFile(index)
        if (html) {
            labels.push(fallbackLabelFromHtml(html, index))
        } else {
            labels.push(`Section ${index + 1}`)
        }
    }
    return labels
}