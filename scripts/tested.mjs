// Says if exactly this code passed all tests before: in its pull request, or when
// it was pushed. If that cannot be found out, it counts as not tested.
//   node scripts/tested.mjs [commit]      needs gh
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const repo = process.env.GITHUB_REPOSITORY ?? 'COPPSARY/skylight.website';
const commit = process.argv[2] ?? process.env.GITHUB_SHA ?? execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const ask = (what) => JSON.parse(execFileSync('gh', ['api', `repos/${repo}/${what}`], { encoding: 'utf8', timeout: 20000 }));
const passed = (sha, event) => ask(`actions/workflows/deploy.yml/runs?head_sha=${sha}&event=${event}&status=success&per_page=1`).total_count > 0;
const files = (sha) => ask(`git/commits/${sha}`).tree.sha;

function where() {
  if (passed(commit, 'push')) return 'when it was pushed';
  for (const pull of ask(`commits/${commit}/pulls`)) {
    // Merging can add what others changed meanwhile. Only the same files count.
    if (pull.merge_commit_sha === commit && files(pull.head.sha) === files(commit) && passed(pull.head.sha, 'pull_request')) return `in pull request ${pull.number}`;
  }
  return null;
}

let found = null;
try {
  found = where();
} catch (error) {
  console.log(`Could not find out: ${error.message.split('\n')[0]}`);
}
console.log(found ? `This code passed all tests ${found}` : 'This code was not tested before, so all tests run');
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `tested=${!!found}\n`);
