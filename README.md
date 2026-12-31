# Call It

A social feed where people make predictions, called **calls**, and build a public record of how often they're right.


## Run it

```sh
npm install
npm run dev        # development server
npm test           # unit tests
npm run build      # typecheck, then build to dist/
npm run preview    # serve the build, including the offline service worker
```

After the first visit, the built app also reloads with no connection. The service worker needs `localhost` or HTTPS.

## How it's organized

| Folder | What it holds |
| --- | --- |
| `src/domain` | Types and rules: records, accuracy, drafts, dates. No React, no storage. |
| `src/state` | The reducer, which is every change the app can make, and the React provider. |
| `src/data` | Demo content and `storage.ts`, the only file that touches localStorage. |
| `src/components`, `src/pages` | The interface, with a CSS module beside each component. |
| `src/styles` | Design tokens and base styles. |

## Rules worth knowing

- **Accuracy** is correct calls divided by settled calls. Open calls don't count, and someone with nothing settled has no accuracy rather than 0%.
- **Results are final.** Authors settle their own calls, once, at any time. Calls can't be edited or deleted.
- **Records are worked out from the posts**, never stored, so they can't drift from the history.
- **Ranking** needs at least 5 settled calls.
- **Agree and Doubt** don't affect anyone's record.

## Extending it

- **Add a topic:** add it to `TOPICS` in `src/domain/types.ts`. The type checker then points to the label and icon it needs.
- **Add an action:** add a case to `src/state/reducer.ts`.
- **Change the saved data's shape:** raise `VERSION` in `src/data/storage.ts`. Older saves are discarded unless you write a migration.
- **Colors:** gold and red mean a result, and chalk blue means something you can act on.

## License

[MIT](LICENSE)
