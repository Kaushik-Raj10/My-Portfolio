import { randomUUID } from 'node:crypto';
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const owner = 'Kaushik-Raj10';
const profile = 'https://github.com/' + owner;
const snapshotPath = fileURLToPath(new URL('../src/data/github.json', import.meta.url));

function cleanText(value) {
  if (value === null || value === undefined) return '';
  if (typeof value !== 'string') throw new Error('Unexpected text in GitHub response.');
  return value
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ')
    .replace(/[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchProjects() {
  const projects = new Map();
  const endpoint = new URL('https://api.github.com/users/' + owner + '/repos');
  endpoint.search = 'type=owner&per_page=100&sort=updated&direction=desc';

  for (let page = 1; ; page++) {
    endpoint.searchParams.set('page', String(page));
    const response = await fetch(endpoint, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'Mrcubic-Portfolio' },
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error('GitHub returned HTTP ' + response.status + '. Try again later.');
    const repos = await response.json();
    if (!Array.isArray(repos)) throw new Error('Unexpected repository list from GitHub.');

    for (const repo of repos) {
      if (typeof repo?.fork !== 'boolean' || typeof repo?.archived !== 'boolean' || typeof repo?.private !== 'boolean') {
        throw new Error('Incomplete repository information from GitHub.');
      }
      if (repo.fork || repo.archived || repo.private) continue;
      if (repo.owner?.login?.toLowerCase() !== owner.toLowerCase()) throw new Error('Unexpected repository owner from GitHub.');
      const name = repo.name;
      if (typeof name !== 'string' || !/^[A-Za-z0-9_.-]{1,100}$/.test(name) || name === '.' || name === '..') {
        throw new Error('Unexpected repository name from GitHub.');
      }
      const url = profile + '/' + name;
      if (repo.html_url?.toLowerCase() !== url.toLowerCase()) {
        throw new Error('Unexpected repository URL from GitHub.');
      }
      projects.set(name.toLowerCase(), {
        name,
        description: cleanText(repo.description),
        language: cleanText(repo.language),
        url,
      });
    }
    if (repos.length < 100) break;
  }

  return [...projects.values()];
}

async function saveProjects(projects) {
  const folder = dirname(snapshotPath);
  const temporaryPath = join(folder, '.github-' + randomUUID() + '.tmp');
  await mkdir(folder, { recursive: true });
  try {
    const snapshot = JSON.stringify({ profile, projects }, null, 2) + '\n';
    await writeFile(temporaryPath, snapshot, { encoding: 'utf8', flag: 'wx' });
    await rename(temporaryPath, snapshotPath);
  } finally {
    await rm(temporaryPath, { force: true });
  }
}

try {
  const projects = await fetchProjects();
  await saveProjects(projects);
  console.log('Updated src/data/github.json with ' + projects.length + ' public repositories.');
} catch (error) {
  console.error('GitHub sync failed. ' + error.message);
  process.exitCode = 1;
}
