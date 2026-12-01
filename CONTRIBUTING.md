# Contributing

1. Fork the repository and create a branch.
2. Add every new string to all files in `src/messages/`.
3. Check both directions (`/en` and `/ar`).
4. Before opening a pull request, run:

```bash
npm run format
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```
