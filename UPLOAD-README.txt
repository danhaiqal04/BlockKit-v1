POH Digital BlocKit — GitHub repository bundle

This ZIP contains the app source, required public assets, build configuration, tests, project specs/docs, and current Page 06–09 screenshots.

To use it:
1. Extract the ZIP on your computer.
2. Create an empty GitHub repository.
3. Upload the extracted files and folders (keep their folder structure). Do not upload this ZIP as the repository's only file.
4. For GitHub Pages, configure a GitHub Actions workflow to run `npm ci`, `npm run build`, and publish `dist/`. This bundle does not deploy automatically.

Excluded: local .git history, node_modules, dist, test results, old archive/reference materials, and the generated PDF export.