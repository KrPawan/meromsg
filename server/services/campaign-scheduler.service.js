import { MessageCampaign, CampaignRecipient, Contact, Group, ContactGroup } from '../models/index.js';
import { whatsappService } from './index.js';
import { Op } from 'sequelize';
import { WhatsAppDevice } from '../models/index.js';

class CampaignScheduler {
  constructor() {
    this.schedulerInterval = null;
    this.isRunning = false;
  }

  // Start the scheduler
  start() {
    if (this.isRunning) {
      console.log('⚠️ Campaign scheduler is already running');
      return;
    }

    console.log('🚀 Starting campaign scheduler...');
    this.isRunning = true;

    // Check for scheduled campaigns every minute
    this.schedulerInterval = setInterval(async () => {
      await this.checkScheduledCampaigns();
    }, 60 * 1000); // Check every minute

    // Also check immediately on startup
    this.checkScheduledCampaigns();
  }

  // Stop the scheduler
  stop() {
    if (this.schedulerInterval) {
      clearInterval(this.schedulerInterval);
      this.schedulerInterval = null;
    }
    this.isRunning = false;
    console.log('⏹️ Campaign scheduler stopped');
  }

  // Check for campaigns that need to be sent
  async checkScheduledCampaigns() {
    try {
      const now = new Date();
      console.log(`🕐 Campaign scheduler check at ${now.toISOString()}`);

      // Find campaigns that are scheduled and due to be sent
      const scheduledCampaigns = await MessageCampaign.findAll({
        where: {
          status: 'scheduled',
          scheduledAt: {
            [Op.lte]: now // scheduledAt <= now
          }
        }
      });

      if (scheduledCampaigns.length > 0) {
        console.log(`📅 Found ${scheduledCampaigns.length} scheduled campaigns to process`);
        
        for (const campaign of scheduledCampaigns) {
          try {
            // Check if the device still exists
            const device = await WhatsAppDevice.findOne({
              where: { deviceId: campaign.deviceId }
            });

            if (!device) {
              console.log(`⚠️ Campaign ${campaign.name} references deleted device ${campaign.deviceId}, marking as cancelled`);
              await campaign.update({ 
                status: 'cancelled',
                errorMessage: 'Device was deleted'
              });
              continue;
            }

            await this.executeScheduledCampaign(campaign);
          } catch (error) {
            console.error(`❌ Error executing scheduled campaign ${campaign.id}:`, error);
            // Mark campaign as failed
            await campaign.update({ status: 'cancelled' });
          }
        }
      }
    } catch (error) {
      console.error('❌ Error in campaign scheduler:', error);
    }
  }

  // Execute a scheduled campaign
  async executeScheduledCampaign(campaign) {
    try {
      console.log(`🚀 Executing scheduled campaign: ${campaign.name} (ID: ${campaign.id})`);
      
      // Update campaign status to running
      await campaign.update({ status: 'running' });

      // Get campaign recipients
      const recipients = await CampaignRecipient.findAll({
        where: { campaignId: campaign.id },
        include: [{
          model: Contact,
          attributes: ['id', 'name', 'phone']
        }]
      });

      if (recipients.length === 0) {
        console.log(`⚠️ No recipients found for campaign ${campaign.id}`);
        await campaign.update({ 
          status: 'completed',
          sentCount: 0,
          failedCount: 0
        });
        return;
      }

      console.log(`📤 Sending campaign to ${recipients.length} recipients`);

      // Send messages to all recipients
      let successful = 0;
      let failed = 0;

      for (const recipient of recipients) {
        try {
          // Check if WhatsApp device is connected
          const deviceStatus = await whatsappService.getDeviceStatus(campaign.deviceId);
          console.log(`🔍 Device ${campaign.deviceId} status: ${deviceStatus}`);
          
          if (deviceStatus !== 'connected') {
            console.log(`⚠️ Device ${campaign.deviceId} is not connected (status: ${deviceStatus}), skipping recipient ${recipient.Contact.phone}`);
            failed++;
            await recipient.update({ status: 'failed', errorMessage: `Device not connected (${deviceStatus})` });
            continue;
          }

          // Send the message
          const result = await whatsappService.sendMessage(
            campaign.deviceId,
            recipient.Contact.phone,
            campaign.message,
            campaign.mediaUrl
          );

          if (result.success) {
            successful++;
            await recipient.update({ status: 'sent', sentAt: new Date() });
            console.log(`✅ Message sent to ${recipient.Contact.phone}`);
          } else {
            failed++;
            await recipient.update({ 
              status: 'failed', 
              errorMessage: result.error || 'Unknown error' 
            });
            console.log(`❌ Failed to send message to ${recipient.Contact.phone}: ${result.error}`);
          }

          // Add delay between messages to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 1000));

        } catch (error) {
          console.error(`❌ Error sending to ${recipient.Contact.phone}:`, error);
          failed++;
          await recipient.update({ 
            status: 'failed', 
            errorMessage: error.message 
          });
        }
      }

      // Update campaign with final status
      const finalStatus = failed === 0 ? 'completed' : 'completed';
      await campaign.update({
        status: finalStatus,
        sentCount: successful,
        failedCount: failed
      });

      console.log(`✅ Campaign ${campaign.name} completed: ${successful} sent, ${failed} failed`);

    } catch (error) {
      console.error(`❌ Error executing campaign ${campaign.id}:`, error);
      await campaign.update({ 
        status: 'cancelled',
        errorMessage: error.message
      });
      throw error;
    }
  }

  // Get scheduler status
  getStatus() {
    return {
      isRunning: this.isRunning,
      lastCheck: new Date().toISOString()
    };
  }
}

// Create and export a singleton instance
const campaignScheduler = new CampaignScheduler();
export default campaignScheduler;
