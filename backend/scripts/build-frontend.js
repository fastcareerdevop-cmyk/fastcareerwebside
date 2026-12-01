const { execFileSync } = require('node:child_process');
const { cpSync, existsSync } = require('node:fs');
const path = require('node:path');

const backend = path.resolve(__dirname, '..');
const frontend = path.join(backend, '..', 'frontend');

if (!existsSync(path.join(frontend, 'package-lock.json'))) {
  console.log('Frontend source unavailable. Using packaged frontend assets.');
  process.exit(0);
}

console.log('Building frontend...');
const runNpm = (args) => {
  execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
    cwd: frontend,
    stdio: 'inherit',
  });
};

runNpm(['ci', '--include=dev']);
runNpm(['run', 'build']);
cpSync(path.join(frontend, 'dist'), path.join(backend, 'public'), { recursive: true });
console.log('Build complete!');
