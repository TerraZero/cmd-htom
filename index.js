#!/usr/bin/env node

const FS = require('fs');
const Path = require('path');
const Glob = require('glob');
const { program } = require('commander');
const { NodeHtmlMarkdown } = require('node-html-markdown');

program
  .option('--from <from>')
  .option('--to <to>')
  .option('--pattern <pattern>')
  .option('-n, --dry-run');

program.parse();

const options = program.opts();
if (options.dryRun) {
  console.log('OPTIONS:', options);
}

if (!options.from || !options.to) {
  throw new Error('No "--from <from>" or "--to <to>" set.');
}

const from = options.from;

if (!FS.existsSync(from)) {
  throw new Error('The "from" path "' + from + '" don\'t exists.');
}

const to = Path.normalize(options.to);

if (!FS.existsSync(to)) {
  throw new Error('The "to" path "' + to + '" don\'t exists.');
}

const files = Glob.sync(options.pattern ?? '*.{htm,html}', {
  cwd: from,
});

console.log('FOUND', files.length, 'files.');

if (options.dryRun) {
  for (let i = 0; i < files.length && i < 10; i++) {
    console.log('-', files[i]);
  }
  if (files.length > 10) {
    console.log('- ...');
  }
} else {
  for (const file of files) {
    console.log('READ:', Path.join(from, file) + ':');
    const html = FS.readFileSync(Path.join(from, file));
    const markdown = NodeHtmlMarkdown.translate(html.toString(), {});
    prepareDir(to, file);
    const ext = Path.extname(file);
    const target = Path.join(to, file.substring(0, file.length - ext.length) + '.md');
    console.log('  - WRITE:', target);
    FS.writeFileSync(target, markdown);
    console.log('  - DONE');
  }
  console.log('FINISHED:', files.length, 'files');
}

function prepareDir(to, path) {
  const parts = Path.dirname(path).split(Path.sep);
  for (const part of parts) {
    to = Path.join(to, part);
    if (!FS.existsSync(to)) {
      console.log('  - CREATE:', 'directory', to);
      FS.mkdirSync(to);
    }
  }
}