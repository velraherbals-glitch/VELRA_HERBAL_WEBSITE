#!/usr/bin/env node
/**
 * Velra Herbal — Database Backup Automation Script (Phase 9)
 * ─────────────────────────────────────────────────────────────────────────────
 * Usage:
 *   node backup.js              → Run a one-time backup
 *   node backup.js --prune-only → Only prune old backups, skip new dump
 *
 * What it does:
 *   1. Creates a timestamped pg_dump file in ./backups/
 *   2. Prunes backup files older than BACKUP_RETENTION_DAYS (default: 7)
 *   3. Logs all activity with timestamps
 *   4. Exits with code 0 on success, 1 on failure (suitable for cron/task scheduler)
 *
 * Scheduling (Linux/Mac cron - daily at 2:00 AM):
 *   0 2 * * * cd /path/to/velra/backend && node backup.js >> ./backups/backup.log 2>&1
 *
 * Scheduling (Windows Task Scheduler):
 *   Action: node "F:\product\Velra-Website\backend\backup.js"
 *   Trigger: Daily at 02:00
 */

'use strict';

const { execSync, spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '.env') });

// ─────────────────────────────────────────────────────────────────────────────
// Configuration
// ─────────────────────────────────────────────────────────────────────────────
const DB_HOST     = process.env.DB_HOST     || 'localhost';
const DB_PORT     = process.env.DB_PORT     || '5432';
const DB_NAME     = process.env.DB_NAME     || 'velra_db';
const DB_USER     = process.env.DB_USER     || 'postgres';
const DB_PASSWORD = process.env.DB_PASSWORD || '';

const BACKUP_DIR            = path.join(__dirname, 'backups');
const BACKUP_RETENTION_DAYS = parseInt(process.env.BACKUP_RETENTION_DAYS || '7');
const PRUNE_ONLY            = process.argv.includes('--prune-only');

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function log(msg) {
  const ts = new Date().toISOString();
  console.log(`[${ts}] ${msg}`);
}

function ensureBackupDir() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    log(`Created backup directory: ${BACKUP_DIR}`);
  }
}

/**
 * Generate a filename like: velra_backup_2026-06-06T02-00-00.sql
 */
function generateFilename() {
  const ts = new Date()
    .toISOString()
    .replace(/:/g, '-')   // colons illegal on Windows paths
    .replace(/\..+/, ''); // strip milliseconds
  return `velra_backup_${ts}.sql`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Core: Run pg_dump
// ─────────────────────────────────────────────────────────────────────────────
function runBackup() {
  const filename = generateFilename();
  const outputPath = path.join(BACKUP_DIR, filename);

  log(`Starting database backup for "${DB_NAME}"...`);
  log(`Output: ${outputPath}`);

  // Check if pg_dump is available
  const pgDumpCheck = spawnSync('pg_dump', ['--version'], { encoding: 'utf8' });
  if (pgDumpCheck.error) {
    log('ERROR: pg_dump not found. Ensure PostgreSQL bin directory is in PATH.');
    log('       On Windows: Add "C:\\Program Files\\PostgreSQL\\<version>\\bin" to PATH.');
    log('       Backup aborted.');
    return false;
  }

  // Set PGPASSWORD for non-interactive auth
  const env = {
    ...process.env,
    PGPASSWORD: DB_PASSWORD,
  };

  const args = [
    '--host', DB_HOST,
    '--port', String(DB_PORT),
    '--username', DB_USER,
    '--dbname', DB_NAME,
    '--format', 'plain',           // plain SQL — human-readable, easiest to restore
    '--no-password',               // password via PGPASSWORD env
    '--clean',                     // include DROP statements before CREATE
    '--if-exists',                 // use IF EXISTS on DROP (safer restore)
    '--file', outputPath,
  ];

  const result = spawnSync('pg_dump', args, { env, encoding: 'utf8' });

  if (result.status !== 0) {
    log(`ERROR: pg_dump exited with status ${result.status}`);
    if (result.stderr) log(`STDERR: ${result.stderr}`);
    // Remove the failed/partial dump file if it was created
    if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
    return false;
  }

  // Verify the file was created and has content
  if (!fs.existsSync(outputPath)) {
    log('ERROR: Backup file was not created.');
    return false;
  }

  const stats = fs.statSync(outputPath);
  const sizeKB = (stats.size / 1024).toFixed(1);

  if (stats.size < 100) {
    log(`WARNING: Backup file is suspiciously small (${sizeKB} KB). Check DB connection and credentials.`);
  } else {
    log(`✓ Backup completed successfully. File size: ${sizeKB} KB`);
  }

  return true;
}

// ─────────────────────────────────────────────────────────────────────────────
// Core: Prune old backups
// ─────────────────────────────────────────────────────────────────────────────
function pruneOldBackups() {
  log(`Pruning backups older than ${BACKUP_RETENTION_DAYS} days from: ${BACKUP_DIR}`);

  if (!fs.existsSync(BACKUP_DIR)) {
    log('Backup directory does not exist. Nothing to prune.');
    return;
  }

  const files = fs.readdirSync(BACKUP_DIR).filter(f => f.endsWith('.sql'));
  const cutoffMs = BACKUP_RETENTION_DAYS * 24 * 60 * 60 * 1000;
  const now = Date.now();
  let pruned = 0;

  for (const file of files) {
    const filePath = path.join(BACKUP_DIR, file);
    const stat = fs.statSync(filePath);
    const ageMs = now - stat.mtimeMs;

    if (ageMs > cutoffMs) {
      try {
        fs.unlinkSync(filePath);
        log(`  Deleted: ${file} (age: ${Math.floor(ageMs / 86400000)}d)`);
        pruned++;
      } catch (err) {
        log(`  ERROR: Could not delete ${file}: ${err.message}`);
      }
    }
  }

  if (pruned === 0) {
    log(`  No old backups to prune.`);
  } else {
    log(`✓ Pruned ${pruned} old backup(s).`);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// List existing backups
// ─────────────────────────────────────────────────────────────────────────────
function listBackups() {
  if (!fs.existsSync(BACKUP_DIR)) return;

  const files = fs.readdirSync(BACKUP_DIR)
    .filter(f => f.endsWith('.sql'))
    .sort()
    .reverse();

  if (files.length === 0) {
    log('No backups found in backup directory.');
    return;
  }

  log(`Current backups (${files.length} total):`);
  files.forEach(f => {
    const stat = fs.statSync(path.join(BACKUP_DIR, f));
    const sizeKB = (stat.size / 1024).toFixed(1);
    const age = Math.floor((Date.now() - stat.mtimeMs) / 86400000);
    log(`  ${f} — ${sizeKB} KB — ${age}d old`);
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Main
// ─────────────────────────────────────────────────────────────────────────────
async function main() {
  log('═══════════════════════════════════════════════════════');
  log('  VELRA HERBAL — DATABASE BACKUP UTILITY');
  log('═══════════════════════════════════════════════════════');

  ensureBackupDir();

  let backupSuccess = true;

  if (!PRUNE_ONLY) {
    backupSuccess = runBackup();
  } else {
    log('--prune-only flag detected. Skipping new backup.');
  }

  pruneOldBackups();
  listBackups();

  log('═══════════════════════════════════════════════════════');

  if (!backupSuccess) {
    log('BACKUP FAILED. Review errors above.');
    process.exit(1);
  }

  log('Backup process completed successfully.');
  process.exit(0);
}

main().catch(err => {
  console.error('Unhandled error in backup script:', err);
  process.exit(1);
});
