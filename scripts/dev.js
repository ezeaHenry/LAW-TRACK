import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npmCommand = isWindows ? 'npm.cmd' : 'npm';

const children = [];

function start(name, args) {
  const child = spawn(npmCommand, args, {
    cwd: process.cwd(),
    stdio: 'inherit',
    shell: isWindows,
  });

  child.on('exit', (code) => {
    console.log(`${name} exited with code ${code ?? 0}`);
  });

  children.push(child);
}

start('backend', ['--prefix', 'backend', 'run', 'dev']);
start('frontend', ['--prefix', 'frontend', 'run', 'dev']);

function shutdown(signal) {
  for (const child of children) {
    child.kill(signal);
  }
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
