import { cp, mkdir, copyFile } from 'node:fs/promises';
import { exists } from 'node:fs';
import { promisify } from 'node:util';

const existsAsync = promisify(exists);
const customerDir = new URL('../dist/customer/', import.meta.url);
const managerDir = new URL('../dist/manager/', import.meta.url);

if (!(await existsAsync(managerDir))) {
  throw new Error('Manager build output was not found.');
}

await mkdir(customerDir, { recursive: true });
await copyFile(new URL('manager.html', managerDir), new URL('manager.html', customerDir));

const managerAssets = new URL('assets/', managerDir);
if (await existsAsync(managerAssets)) {
  await cp(managerAssets, new URL('assets/', customerDir), { recursive: true });
}
