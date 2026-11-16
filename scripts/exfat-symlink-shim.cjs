/*
 * Workaround for volumes without symlink/junction support (e.g. exFAT, such as drive G:).
 * npm workspaces need links in node_modules/@gameradar/*. This preload replaces the
 * creation of a directory symlink with a plain copy. Use only via `npm run install:exfat`.
 * The copy of @gameradar/shared is refreshed by its build script (sync-copy.mjs).
 * On NTFS or Linux/macOS, plain `npm install` works and this file is not needed.
 */
const fs = require('node:fs');
const path = require('node:path');

function resolveTarget(target, linkPath) {
  return path.isAbsolute(target) ? target : path.resolve(path.dirname(linkPath), target);
}

function copyInstead(target, linkPath) {
  const source = resolveTarget(String(target), String(linkPath));
  fs.mkdirSync(path.dirname(linkPath), { recursive: true });
  const stat = fs.statSync(source);
  if (stat.isDirectory()) {
    fs.cpSync(source, linkPath, {
      recursive: true,
      filter: (src) => path.basename(src) !== 'node_modules',
    });
  } else {
    fs.copyFileSync(source, linkPath);
  }
}

const originalSymlinkSync = fs.symlinkSync;
fs.symlinkSync = function (target, linkPath, type) {
  try {
    return originalSymlinkSync.call(fs, target, linkPath, type);
  } catch {
    return copyInstead(target, linkPath);
  }
};

const originalSymlink = fs.symlink;
fs.symlink = function (target, linkPath, type, callback) {
  const cb = typeof type === 'function' ? type : callback;
  const t = typeof type === 'function' ? undefined : type;
  originalSymlink.call(fs, target, linkPath, t, (err) => {
    if (!err) return cb(null);
    try {
      copyInstead(target, linkPath);
      cb(null);
    } catch (copyErr) {
      cb(copyErr);
    }
  });
};

const promises = fs.promises;
const originalPromiseSymlink = promises.symlink;
promises.symlink = async function (target, linkPath, type) {
  try {
    return await originalPromiseSymlink.call(promises, target, linkPath, type);
  } catch {
    return copyInstead(target, linkPath);
  }
};
