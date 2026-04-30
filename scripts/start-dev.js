const { spawn } = require('child_process');

const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const processes = [
  {
    name: 'backend',
    command: npmCommand,
    args: ['--prefix', 'backend', 'run', 'dev']
  },
  {
    name: 'frontend',
    command: npmCommand,
    args: ['--prefix', 'frontend', 'start'],
    env: { BROWSER: 'none' }
  }
];

const children = processes.map(({ name, command, args, env = {} }) => {
  const child = spawn(command, args, {
    stdio: 'inherit',
    shell: false,
    env: { ...process.env, ...env }
  });

  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`${name} exited with code ${code}`);
    }
  });

  return child;
});

const shutdown = () => {
  children.forEach((child) => {
    if (!child.killed) {
      child.kill();
    }
  });
  process.exit();
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
