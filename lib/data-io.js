import { readFileSync, writeFileSync, renameSync } from 'fs';
import { join } from 'path';

const DATA_DIR = join(process.cwd(), 'data');

export function readJSON(filename) {
  try {
    return JSON.parse(readFileSync(join(DATA_DIR, filename), 'utf-8'));
  } catch {
    if (filename === 'sales.json') return {};
    if (filename === 'version.json') return { v: 1 };
    return {};
  }
}

export function writeJSON(filename, data) {
  const filepath = join(DATA_DIR, filename);
  const tmp = filepath + '.tmp';
  writeFileSync(tmp, JSON.stringify(data));
  renameSync(tmp, filepath);
}

export function bumpVersion() {
  const version = { v: Date.now() };
  writeJSON('version.json', version);
  return version.v;
}

export function readProducts() {
  return readJSON('products.json');
}

export function readSales() {
  return readJSON('sales.json');
}

export function getVersion() {
  return readJSON('version.json').v || 1;
}
