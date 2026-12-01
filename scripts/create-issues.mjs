#!/usr/bin/env node
// Turns the tickets in docs/tasks/phase-*.md into GitHub issues using the GitHub CLI (`gh`).
// Compact ticket ids may include a letter suffix (e.g. TB-035b). Stretch tickets are not created.
//
// Dry run (default, changes nothing):
//   node scripts/create-issues.mjs
//
// Delete every OPEN issue that is NOT in the project Done column (keeps Done):
//   node scripts/create-issues.mjs --reset-open --project "Tutorbase"
//
// Create Compact issues (do not pass --project on create — the board auto-adds them):
//   node scripts/create-issues.mjs --create --a <A> --b <B>
//
// Reset then create:
//   node scripts/create-issues.mjs --reset-open --create --a <A> --b <B> --project "Tutorbase"
//
// Run from the project repo after `gh auth login` (project scope: gh auth refresh -s project,read:project).

import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tasksDir = join(root, 'docs', 'tasks');

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? undefined : args[i + 1];
};
const create = args.includes('--create');
const resetOpen = args.includes('--reset-open');
const owners = { A: flag('a'), B: flag('b') };
const project = flag('project');

const AREA_BY_PHASE = {
  0: 'infra',
  1: 'frontend',
  2: 'backend',
  3: 'infra',
  4: 'ai',
};

function parseFile(file) {
  const phase = Number(file.match(/phase-(\d)/)[1]);
  const text = readFileSync(join(tasksDir, file), 'utf8');
  const parts = text.split(/^### /m).slice(1);
  return parts.map((part) => {
    const [heading, ...rest] = part.split('\n');
    const [, id, title] = heading.match(/^(TB-\d+[a-z]?) · (.+)$/) ?? [];
    if (!id) throw new Error(`Unexpected heading in ${file}: ${heading}`);
    const body = rest
      .join('\n')
      .replace(/\n---\s*$/s, '')
      .trim();
    const meta = body.split('\n')[0];
    const owner = meta.match(/Owner: (A|B|Pair)/)?.[1] ?? 'Pair';
    const size = meta.match(/Size: (S|M|L)/)?.[1];
    const weeks = meta.match(/Weeks?: ([\d–-]+)/)?.[1];
    return { id, title, body, phase, owner, size, weeks };
  });
}

const files = readdirSync(tasksDir)
  .filter((f) => /^phase-\d.*\.md$/.test(f))
  .sort();
const tickets = files.flatMap(parseFile);

const labelsFor = (t) =>
  [
    `phase-${t.phase}`,
    AREA_BY_PHASE[t.phase],
    t.size && `size-${t.size}`,
  ].filter(Boolean);

const assigneesFor = (t) =>
  (t.owner === 'Pair' ? [owners.A, owners.B] : [owners[t.owner]]).filter(
    Boolean,
  );

if (!create && !resetOpen) {
  for (const t of tickets) {
    console.log(
      `${t.id}  week ${t.weeks ?? '?'}  ${t.owner.padEnd(4)}  ${(t.size ?? '-').padEnd(1)}  ${t.title}  [${labelsFor(t).join(', ')}]`,
    );
  }
  console.log(`\n${tickets.length} tickets parsed. Nothing was changed.`);
  console.log(
    'Reset only:  node scripts/create-issues.mjs --reset-open --project "Tutorbase"',
  );
  console.log(
    'Create only: node scripts/create-issues.mjs --create --a <A> --b <B>',
  );
  console.log(
    'Both:        node scripts/create-issues.mjs --reset-open --create --a <A> --b <B> --project "Tutorbase"',
  );
  process.exit(0);
}

if (resetOpen && !project) {
  console.error(
    'Error: --reset-open requires --project so Done-column issues can be kept.',
  );
  process.exit(1);
}

const gh = (args, { allowFail = false } = {}) => {
  try {
    return execFileSync('gh', args, { encoding: 'utf8' });
  } catch (error) {
    const stderr = `${error.stderr ?? ''}`;
    if (allowFail) return null;
    if (stderr)
      process.stderr.write(stderr.endsWith('\n') ? stderr : `${stderr}\n`);
    throw error;
  }
};

const ghJson = (args) => JSON.parse(gh(args));

function repoOwnerLogin() {
  const repo = ghJson(['repo', 'view', '--json', 'owner,name']);
  return { owner: repo.owner.login, name: repo.name };
}

function findProjectNumber(owner, title) {
  const projects = ghJson([
    'project',
    'list',
    '--owner',
    owner,
    '--limit',
    '50',
    '--format',
    'json',
  ]);
  const list = Array.isArray(projects) ? projects : (projects.projects ?? []);
  const match = list.find(
    (p) => (p.title ?? p.name ?? '').toLowerCase() === title.toLowerCase(),
  );
  if (!match) {
    throw new Error(
      `Project "${title}" not found for owner ${owner}. Checked: ${
        list.map((p) => p.title ?? p.name).join(', ') || '(none)'
      }`,
    );
  }
  return Number(match.number);
}

/** @returns {Set<number>} issue numbers whose project Status is Done */
function doneIssueNumbers(owner, projectNumber) {
  const raw = gh([
    'project',
    'item-list',
    String(projectNumber),
    '--owner',
    owner,
    '--limit',
    '500',
    '--format',
    'json',
  ]);
  const parsed = JSON.parse(raw);
  const items = Array.isArray(parsed) ? parsed : (parsed.items ?? []);
  const done = new Set();
  for (const item of items) {
    const status =
      item.status ??
      item.Status ??
      item.fieldValues?.find?.(
        (f) => (f.name ?? f.field?.name ?? '').toLowerCase() === 'status',
      )?.value ??
      '';
    const statusText = String(status).trim().toLowerCase();
    if (statusText !== 'done') continue;
    const number = item.content?.number ?? item.number ?? item.content?.Number;
    if (typeof number === 'number') done.add(number);
  }
  return done;
}

function resetOpenIssues() {
  const { owner } = repoOwnerLogin();
  const projectNumber = findProjectNumber(owner, project);
  console.log(
    `Reset: project "${project}" (#${projectNumber}) for ${owner} — keeping Done-column issues, deleting other OPEN issues…`,
  );

  let doneNumbers;
  try {
    doneNumbers = doneIssueNumbers(owner, projectNumber);
  } catch (error) {
    console.error(
      'Could not read project items/Status. Is `gh` logged in with project scope?\n' +
        '  gh auth refresh -s project,read:project\n',
    );
    throw error;
  }

  console.log(
    `Done-column issues to keep: ${[...doneNumbers].sort((a, b) => a - b).join(', ') || '(none)'}`,
  );

  const openIssues = ghJson([
    'issue',
    'list',
    '--state',
    'open',
    '--limit',
    '200',
    '--json',
    'number,title',
  ]);

  const toDelete = openIssues.filter((issue) => !doneNumbers.has(issue.number));
  console.log(
    `Open issues: ${openIssues.length}. Will delete ${toDelete.length}; keep ${openIssues.length - toDelete.length} (Done).`,
  );

  for (const issue of toDelete) {
    console.log(`Deleting #${issue.number}  ${issue.title}`);
    gh(['issue', 'delete', String(issue.number), '--yes']);
  }
  console.log('Reset finished.\n');
}

if (resetOpen) {
  resetOpenIssues();
}

if (!create) {
  process.exit(0);
}

const allLabels = new Set(tickets.flatMap(labelsFor));
for (const label of allLabels) gh(['label', 'create', label, '--force']);

// Only skip if an issue with this exact title still exists (e.g. Done TB-013).
const existing = new Map(
  ghJson([
    'issue',
    'list',
    '--state',
    'all',
    '--limit',
    '200',
    '--json',
    'title,url,number,state',
  ]).map((issue) => [issue.title, issue]),
);

for (const t of tickets) {
  const title = `${t.id} · ${t.title}`;
  if (existing.has(title)) {
    const ex = existing.get(title);
    console.log(
      `${t.id} → ${ex.url} (already exists #${ex.number}, ${ex.state} — left as-is)`,
    );
    continue;
  }

  // Never pass --project here: the Tutorbase project auto-adds new issues.
  // Passing --project causes "Content already exists in this project" and can stall.
  const ghArgs = ['issue', 'create', '--title', title, '--body', t.body];
  for (const label of labelsFor(t)) ghArgs.push('--label', label);
  for (const user of assigneesFor(t)) ghArgs.push('--assignee', user);

  const url = gh(ghArgs).trim();
  console.log(`${t.id} → ${url}`);
}
