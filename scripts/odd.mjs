// Puts a made-up release on top of the saved ones, written like nobody should.
// A pull request is tested with it, so a real release is never the first to
// find out what the site cannot show. Do not commit what it writes.
import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../src/data/releases.json', import.meta.url);
const list = JSON.parse(readFileSync(file, 'utf8')).filter((r) => r.tag !== 'v99.10.0');
const long = 'averylongwordwithoutanybreak'.repeat(8);
const body = `Words before any heading, and a bare address: https://example.com/${long}

# New
- ${'This sentence goes on and on, '.repeat(12)}and has **bold words** and a [link](https://example.com/${long}) in it. [A link](https://example.com) starts the next one.
- ${long}
- \`${long}\`
- <b>HTML</b> & signs < > "quotes" 'and' {braces} \${more}
- Five
- Six

#### A small heading right after a big one
1. One
2. Two

![](https://coppsary.github.io/skylight.website/og/home.png)

<img src="https://coppsary.github.io/skylight.website/og/home.png" width="2000">

| A | table | ${long} |
|---|---|---|
| 1 | 2 | 3 |

\`\`\`
${long} ${long}
\`\`\`

**Fixed**
`;
writeFileSync(file, JSON.stringify([{ ...list[0], tag: 'v99.10.0', name: `Skylight 99.10.0: ${'a name that is far too long '.repeat(5)}`, body }, ...list], null, 2) + '\n');
console.log('The newest release is now a made-up one');
