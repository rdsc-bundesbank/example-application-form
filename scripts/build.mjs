import {spawnSync} from 'node:child_process';
import {copyFileSync, rmSync} from 'node:fs';

const modeIndex = process.argv.indexOf('--app-mode');
const appMode = modeIndex >= 0 ? process.argv[modeIndex + 1] : undefined;

const modes = appMode === undefined ? ['external', 'internal'] : [appMode];

if (modes.some((mode) => mode !== 'internal' && mode !== 'external')) {
  console.error('Usage: npm run build [-- --app-mode internal|external]');
  process.exit(1);
}

rmSync('dist', {recursive: true, force: true});

for (const mode of modes) {
  const result = spawnSync('vite', ['build', '--emptyOutDir=false'], {
    stdio: 'inherit',
    shell: true,
    env: {...process.env, APP_MODE: mode},
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }

  copyFileSync('dist/index.html', `dist/${mode}.html`);
}
