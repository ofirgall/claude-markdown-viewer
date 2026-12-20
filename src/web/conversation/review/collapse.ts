// Files that start collapsed in the review (change-review U6): generated files by name. Big and deleted files are rules in model.ts.
export const GENERATED: RegExp[] = [
  /(^|\/)package-lock\.json$/,
  /(^|\/)npm-shrinkwrap\.json$/,
  /\.lock$/, // yarn.lock, Cargo.lock, poetry.lock, Gemfile.lock, ...
  /(^|\/)pnpm-lock\.yaml$/,
  /\.min\.[^/]+$/,
  /\.map$/,
  /(^|\/)dist\//,
  /\.snap$/,
]
/** more changed lines than this start collapsed */
export const BIG_LINES = 400
