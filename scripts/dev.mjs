import { spawn } from 'node:child_process';

// Accept standard Next arguments and the hosted preview's equivalent flags.
const incoming = process.argv.slice(2);
const args = [];
for (const arg of incoming) {
  if (arg === '--strictPort') continue;
  args.push(arg === '--host' ? '--hostname' : arg);
}
const child = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'dev', ...args],
  {
    stdio: 'inherit',
    env: process.env,
  },
);
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('exit', (code) => process.exit(code ?? 1));
