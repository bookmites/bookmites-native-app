import { applyChapterNavDelta } from "./chapterNavProgressMath";

const base = {
  top: 0,
  bottom: 0,
  atTop: false,
  atBottom: false,
  previousEnabled: true,
  nextEnabled: true,
  revealPx: 100,
};

describe("applyChapterNavDelta", () => {
  it("ignores mid-chapter motion so the WebView keeps native scroll", () => {
    expect(applyChapterNavDelta({ ...base, dty: 40 })).toEqual({ top: 0, bottom: 0 });
    expect(applyChapterNavDelta({ ...base, dty: -40 })).toEqual({ top: 0, bottom: 0 });
  });

  it("opens previous only from extra pull-down while at the top", () => {
    expect(applyChapterNavDelta({ ...base, atTop: true, dty: 50 })).toEqual({ top: 0.5, bottom: 0 });
    expect(applyChapterNavDelta({ ...base, atTop: true, dty: -50 })).toEqual({ top: 0, bottom: 0 });
  });

  it("opens next only from extra pull-up while at the bottom", () => {
    expect(applyChapterNavDelta({ ...base, atBottom: true, dty: -25 })).toEqual({ top: 0, bottom: 0.25 });
    expect(applyChapterNavDelta({ ...base, atBottom: true, dty: 25 })).toEqual({ top: 0, bottom: 0 });
  });

  it("uses only the leftover delta after the edge, not the whole swipe", () => {
    expect(applyChapterNavDelta({ ...base, atBottom: true, dty: -8 })).toEqual({ top: 0, bottom: 0.08 });
  });

  it("lets the user pull the sheet back in", () => {
    expect(applyChapterNavDelta({ ...base, top: 0.4, atTop: true, dty: -20 })).toEqual({
      top: 0.2,
      bottom: 0,
    });
    expect(applyChapterNavDelta({ ...base, bottom: 0.4, atBottom: true, dty: 20 })).toEqual({
      top: 0,
      bottom: 0.2,
    });
  });

  it("does not open a disabled edge on a short chapter", () => {
    expect(
      applyChapterNavDelta({
        ...base,
        atTop: true,
        atBottom: true,
        previousEnabled: false,
        dty: 40,
      }),
    ).toEqual({ top: 0, bottom: 0 });
    expect(
      applyChapterNavDelta({
        ...base,
        atTop: true,
        atBottom: true,
        nextEnabled: false,
        dty: -40,
      }),
    ).toEqual({ top: 0, bottom: 0 });
  });
});
