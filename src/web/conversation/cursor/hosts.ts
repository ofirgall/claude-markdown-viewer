// What a view lends to cursor mode and only it can do (D2). No imports, so a view can register without a cycle.
export interface ReviewHost {
  /** `]`/`[` from the hunk holding `from`; the hunk head landed on */
  step(dir: 1 | -1, from?: Element): Promise<Element | null>
  /** the reader's own scrolling: a pending anchor restore must not pull the view back */
  userMoved(): void
}
let review: ReviewHost | undefined
export const reviewHost = (): ReviewHost | undefined => review
export function registerReviewHost(h: ReviewHost): () => void {
  review = h
  return () => { if (review === h) review = undefined }
}
