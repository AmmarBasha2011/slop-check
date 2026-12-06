import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { addContributor, cleanName, isValidLogin } from '../.github/scripts/contributors.js';

const README = [
  '## Contributors',
  '',
  'Thank you to everyone who has made slop-check better:',
  '[Dillon](https://github.com/flipcyde101),',
  '[JELLY](https://github.com/chenxiaokeng666-prog) and',
  '[Tejas Dadhich](https://github.com/Tejaa11).',
  '',
  'Want your name here?',
].join('\n');

test('addContributor adds a new login at the end of the list', () => {
  const updated = addContributor(README, 'new-person', 'New Person');
  assert.equal(updated, [
    '## Contributors',
    '',
    'Thank you to everyone who has made slop-check better:',
    '[Dillon](https://github.com/flipcyde101),',
    '[JELLY](https://github.com/chenxiaokeng666-prog),',
    '[Tejas Dadhich](https://github.com/Tejaa11) and',
    '[New Person](https://github.com/new-person).',
    '',
    'Want your name here?',
  ].join('\n'));
});

test('addContributor returns null when the login is already listed, in any case', () => {
  assert.equal(addContributor(README, 'Tejaa11', 'Someone Else'), null);
  assert.equal(addContributor(README, 'FLIPCYDE101', ''), null);
});

test('addContributor turns a one-name list into "A and B."', () => {
  const single = 'Thank you to everyone who has made slop-check better:\n[Dillon](https://github.com/flipcyde101).\n';
  assert.equal(
    addContributor(single, 'kr-subh', 'Subhash'),
    'Thank you to everyone who has made slop-check better:\n[Dillon](https://github.com/flipcyde101) and\n[Subhash](https://github.com/kr-subh).\n',
  );
});

test('addContributor refuses a bad login or a README it cannot read', () => {
  assert.throws(() => addContributor(README, 'bad login', 'x'), /not a GitHub login/);
  assert.throws(() => addContributor('# no list here', 'someone', 'x'), /has no line/);
  const broken = README.replace('[JELLY](https://github.com/chenxiaokeng666-prog) and', 'JELLY and');
  assert.throws(() => addContributor(broken, 'someone', 'x'), /is not a linked name/);
});

test('cleanName keeps real names and drops characters that break the link', () => {
  assert.equal(cleanName('Prakash Chand Jain', 'p'), 'Prakash Chand Jain');
  assert.equal(cleanName('José O\'Neil-Ng', 'j'), 'José O\'Neil-Ng');
  assert.equal(cleanName('evil](https://x.y) [x', 'evil-login'), 'evilhttpsx.y x');
  assert.equal(cleanName('  ', 'fallback'), 'fallback');
  assert.equal(cleanName(null, 'fallback'), 'fallback');
  assert.equal(cleanName('[]()', 'fallback'), 'fallback');
});

test('isValidLogin accepts GitHub logins only', () => {
  assert.ok(isValidLogin('Prakash-codeMaker'));
  assert.ok(!isValidLogin(''));
  assert.ok(!isValidLogin('a/b'));
  assert.ok(!isValidLogin('a'.repeat(40)));
});

test('the real README list can be read and is left alone for a listed login', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.equal(addContributor(readme, 'rishav-raj-genx', 'Rishav Raj'), null);
  assert.ok(addContributor(readme, 'someone-new', 'Someone New').includes('[Someone New](https://github.com/someone-new).'));
});
