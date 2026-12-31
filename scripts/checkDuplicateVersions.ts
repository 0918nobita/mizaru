import { readFile } from 'node:fs/promises';
import path from 'node:path';

const SINGLE_VERSION_PACKAGES: string[] = ['satteri'];

const lockfile = await readFile(path.join(import.meta.dirname, '..', 'pnpm-lock.yaml'), 'utf8');

const versionDuplicatedPackages: Array<{ packageName: string; versions: Set<string> }> = [];

for (const packageName of SINGLE_VERSION_PACKAGES) {
  // packages と snapshots の見出し (例: "  satteri@0.11.7:") から版を集める
  const pattern = new RegExp(`^ {2}'?${RegExp.escape(packageName)}@(?<version>[^:('"]+)`, 'gmu');
  const versions = new Set(lockfile.matchAll(pattern).map(({ groups }) => groups!.version!));
  if (versions.size > 1) {
    versionDuplicatedPackages.push({ packageName, versions });
  }
}

if (versionDuplicatedPackages.length > 0) {
  const errorDetail = versionDuplicatedPackages.map(
    ({ packageName, versions }) => `${packageName}(${[...versions].join(', ')})`,
  );
  console.error(`複数バージョンがインストールされています: ${errorDetail.join(', ')}`);
  process.exitCode = 1;
}
