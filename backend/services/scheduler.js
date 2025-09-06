const cron = require('node-cron');
const NotificationService = require('./notificationService');

class Scheduler {
  constructor(io) {
    this.notificationService = new NotificationService(io);
    this.jobs = [];
  }

  start() {
    console.log('Starting notification scheduler...');

    // Check for due date reminders every hour
    const dueDateJob = cron.schedule('0 * * * *', async () => {
      console.log('Running due date reminder check...');
      try {
        await this.notificationService.scheduleDueDateReminders();
      } catch (error) {
        console.error('Error in due date reminder job:', error);
      }
    }, {
      scheduled: false
    });

    this.jobs.push(dueDateJob);
    dueDateJob.start();

    console.log('Notification scheduler started successfully');
  }

  stop() {
    console.log('Stopping notification scheduler...');
    this.jobs.forEach(job => {
      job.stop();
    });
    this.jobs = [];
    console.log('Notification scheduler stopped');
  }
}

module.exports = Scheduler;
