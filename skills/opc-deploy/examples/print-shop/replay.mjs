import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { preview, pricingPath, stylesheet, updatedHeadline } from './preview.mjs';

const check = fileURLToPath(new URL('../../scripts/check-preview.mjs', import.meta.url));
const run = promisify(execFile);
const site = await preview();
async function observe(expectExit) {
  try {
    const { stdout } = await run(process.execPath, [check, site.origin, pricingPath, updatedHeadline, stylesheet]);
    if (expectExit !== 0) throw new Error('The broken route unexpectedly passed.');
    return JSON.parse(stdout).checks;
  } catch (error) {
    if (error.code !== expectExit || typeof error.stdout !== 'string') throw error;
    return JSON.parse(error.stdout).checks;
  }
}
try {
  await site.applyCopyEdit();
  site.setHomepageFirst(true);
  const before = await observe(1);
  site.setHomepageFirst(false);
  const after = await observe(0);
  console.log(JSON.stringify({ before, after }, null, 2));
} finally {
  await site.close();
}
