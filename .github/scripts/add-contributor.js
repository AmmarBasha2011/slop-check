// Adds one contributor to README.md. Used by .github/workflows/contributors.yml.
// LOGIN is the GitHub login, NAME the display name (may be empty).
import { readFileSync, writeFileSync } from 'node:fs';
import { addContributor } from './contributors.js';

const login = process.env.LOGIN || '';
const name = process.env.NAME || '';

const readme = readFileSync('README.md', 'utf8');
const updated = addContributor(readme, login, name);

if (updated === null) {
  console.log(`${login} is already in the README contributors list.`);
} else {
  writeFileSync('README.md', updated);
  console.log(`Added ${login} to the README contributors list.`);
}
