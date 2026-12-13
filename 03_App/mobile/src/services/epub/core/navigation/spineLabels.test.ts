/// <reference types="node" />
import { readFile } from "fs/promises";

import { Epub } from "../epub";
import { buildSpineLabels, spineIndexForManifestHref } from "./spineLabels";

const TEST_EPUB_PATH = "test/fixtures/epub/guy";

describe("spineLabels", () => {
    let epub: Epub;

    beforeAll(async () => {
        epub = await Epub.open(TEST_EPUB_PATH, {
            readFile: (path) => readFile(path, "utf-8"),
        });
    });

    it("resolves manifest hrefs to spine indices", () => {
        const pkg = epub.package;
        const opfDir = epub.oebpsPath;
        expect(spineIndexForManifestHref(pkg, opfDir, "text/chapter-1.xhtml")).toBe(2);
        expect(spineIndexForManifestHref(pkg, opfDir, "text/chapter-2.xhtml")).toBe(3);
    });

    it("builds labels from nav TOC with fallbacks", async () => {
        const labels = await buildSpineLabels(epub);
        expect(labels.length).toBe(epub.spine.itemref.length);
        expect(labels[2]).toBe("I");
        expect(labels[3]).toBe("II");
        expect(labels.every((label) => label.length > 0)).toBe(true);
    });
});