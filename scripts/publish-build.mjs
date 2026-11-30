import { cp, readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const build = new URL('dist/', root);
await cp(build, root, { recursive: true });

const projects = JSON.parse(await readFile(new URL('app/src/projects.json', root), 'utf8'));
for (const { slug } of projects) {
  const url = `./#/portfolio/${slug}`;
  await writeFile(new URL(`${slug}.html`, root), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta http-equiv="refresh" content="0; url=${url}">
  <title>Portfolio project</title>
</head>
<body><a href="${url}">Open portfolio project</a></body>
</html>
`);
}
