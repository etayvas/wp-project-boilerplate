import { readFileSync, mkdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');
const configPath = join(rootDir, 'project.config.json');
const vscodeDir = join(rootDir, '.vscode');
const sftpPath = join(vscodeDir, 'sftp.json');

const config = JSON.parse(readFileSync(configPath, 'utf8'));

mkdirSync(vscodeDir, { recursive: true });

const sftpConfig = {
  name: config.clientName,
  host: config.sftp.host,
  username: config.sftp.username,
  password: config.sftp.password,
  remotePath: config.sftp.remotePath,
  protocol: config.sftp.protocol,
  port: config.sftp.port ?? 22,
  uploadOnSave: true,
  syncMode: 'update',
  watcher: {
    files: 'assets/**/*',
    autoUpload: true,
    autoDelete: false,
  },
  ignore: [
    '**/.vscode/**',
    '**/.git/**',
    '**/node_modules/**',
    '**/src/**',
    'package.json',
    'package-lock.json',
    'vite.config.js',
    'project.config.json',
    'scripts/**',
    '.cursorrules',
    '.gitignore',
  ],
};

writeFileSync(sftpPath, `${JSON.stringify(sftpConfig, null, 2)}\n`);

console.log('Successfully generated .vscode/sftp.json');
