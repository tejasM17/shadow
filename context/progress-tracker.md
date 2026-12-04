# Progress Tracker
## Phase
- Next: feature 04

## Done
| # | Feature | Key locations |
|---|---|---|
| 01 | Foundation design system | `src/index.css`, `src/app/App.tsx`, `src/main.tsx`, `src/lib/utils.ts`, `vite.config.ts`, `tsconfig.json` |
| 02 | Shell, accessibility, Calm Mode | `src/app/App.tsx`, `src/store/a11y-store.ts`, `src/components/shell/`, `src/lib/flash.ts` |
| 03 | 3D office scene | `src/components/scene/`, `src/app/silence-screen.tsx`, `src/index.css` |

## Verification notes
- Feature 03 production build passes after adding the `postprocessing` peer dependency required by `@react-three/postprocessing`.
- Integrated laptop GPU frame rate and zero-frame Calm Mode behavior require an interactive browser/devtools run and remain unverified here.
- Scene rails are implemented as `desk`, `corridor`, `lifts`, `stairs`, and `street`; later scenario acts can select them when act state is introduced.

## Open questions
- (none)
