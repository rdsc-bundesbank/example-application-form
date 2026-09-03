import {spawnSync} from 'node:child_process';

const modeIndex = process.argv.indexOf('--app-mode');
const appMode = modeIndex >= 0 ? process.argv[modeIndex + 1] : 'external';
const viteArgs = process.argv.slice(2).filter((_, index, args) => {
  return index !== modeIndex - 2 && index !== modeIndex - 1;
});

if (appMode !== 'internal' && appMode !== 'external') {
  console.error('Usage: npm run dev -- --app-mode internal|external');
  process.exit(1);
}

const result = spawnSync('vite', viteArgs, {
  stdio: 'inherit',
  shell: true,
  env: {...process.env, APP_MODE: appMode},
});

process.exit(result.status ?? 1);
