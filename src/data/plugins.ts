import { PLUGINS } from './site';

/** Those in the public list, written after its listing files. */
export const LISTED = [
  { name: 'Skylight Control', text: 'Fan modes, temperatures and battery of your laptop. An app that adds its own card.', needs: 'An ASUS laptop with Windows', to: 'https://coppsary.github.io/skylight-control.website/' },
  { name: 'Pull requests', text: 'Your pull request that changed last, and its checks.', needs: 'Python and the GitHub CLI', to: `${PLUGINS}/tree/main/plugins/pull-requests` },
  { name: 'Hello', text: 'The smallest one with a button: it counts your clicks. Good to start from.', needs: 'Python', to: `${PLUGINS}/tree/main/plugins/hello` },
];

export const FOLDERS = [
  ['Windows', '%APPDATA%\\Skylight\\plugins'],
  ['macOS', '~/Library/Application Support/Skylight/plugins'],
  ['Linux', '~/.config/Skylight/plugins'],
];

export const SETUP = `{
  "name": "My plugin",
  "command": ["python", "main.py"],
  "interval": 30
}`;
export const PROGRAM = `import json

card = {
  "title": "It works",
  "text": "My first card"
}
print(json.dumps(card))`;
