// Reads and updates the "Contributors" list in README.md.
// The list is one linked name per line, joined with commas and a final "and".

const LIST_START = 'Thank you to everyone who has made slop-check better:';
const ENTRY = /^\[([^\]]+)\]\(https:\/\/github\.com\/([A-Za-z0-9-]+)\)(?:,| and|\.)$/;
const LOGIN = /^[A-Za-z0-9-]{1,39}$/;

export function isValidLogin(login) {
  return LOGIN.test(login);
}

// A GitHub display name is free text, so keep only characters that cannot
// break the Markdown link, and fall back to the login when nothing is left.
export function cleanName(name, login) {
  const kept = String(name || '').replace(/[^\p{L}\p{M}\p{N} .'_-]/gu, '');
  const cleaned = kept.replace(/\s+/g, ' ').trim().slice(0, 50).trim();
  return cleaned === '' ? login : cleaned;
}

function readList(lines) {
  const start = lines.indexOf(LIST_START);
  if (start === -1) {
    throw new Error(`README.md has no line "${LIST_START}"`);
  }
  const entries = [];
  let end = start + 1;
  while (end < lines.length && lines[end].trim() !== '') {
    const match = ENTRY.exec(lines[end]);
    if (!match) {
      throw new Error(`README.md contributors line ${end + 1} is not a linked name: ${lines[end]}`);
    }
    entries.push({ name: match[1], login: match[2] });
    end += 1;
  }
  return { start, end, entries };
}

function formatList(entries) {
  return entries.map((entry, index) => {
    let ending = ',';
    if (index === entries.length - 1) {
      ending = '.';
    } else if (index === entries.length - 2) {
      ending = ' and';
    }
    return `[${entry.name}](https://github.com/${entry.login})${ending}`;
  });
}

// Returns the new README text, or null when the login is already listed.
export function addContributor(readme, login, name) {
  if (!isValidLogin(login)) {
    throw new Error(`"${login}" is not a GitHub login`);
  }
  const lines = readme.split('\n');
  const { start, end, entries } = readList(lines);
  const listed = entries.some((entry) => entry.login.toLowerCase() === login.toLowerCase());
  if (listed) {
    return null;
  }
  entries.push({ name: cleanName(name, login), login });
  lines.splice(start + 1, end - start - 1, ...formatList(entries));
  return lines.join('\n');
}
