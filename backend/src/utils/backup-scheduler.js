const { fork } = require('child_process');
const path = require('path');

/**
 * Starts a lightweight interval timer that checks every 60 seconds.
 * Triggers the backup.js script daily at 01:00 AM local server time.
 */
function startBackupScheduler() {
  console.log('⏳ [BackupScheduler] Database daily backup automatic scheduler initialized.');
  
  setInterval(() => {
    const now = new Date();
    // Trigger at exactly 01:00 AM local time
    if (now.getHours() === 1 && now.getMinutes() === 0) {
      console.log('⏰ [BackupScheduler] It is 01:00 AM. Initializing scheduled database backup...');
      
      const backupScriptPath = path.join(__dirname, '..', '..', 'backup.js');
      const backupProcess = fork(backupScriptPath, [], {
        stdio: 'inherit'
      });
      
      backupProcess.on('close', (code) => {
        if (code === 0) {
          console.log('✅ [BackupScheduler] Database backup process completed successfully.');
        } else {
          console.error(`❌ [BackupScheduler] Database backup process failed with exit code: ${code}`);
        }
      });
    }
  }, 60000); // Check once every minute
}

module.exports = { startBackupScheduler };
