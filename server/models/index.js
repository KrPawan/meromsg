import User from './user.model.js';
import Contact from './contact.model.js';
import Group from './group.model.js';
import ContactGroup from './contact-group.model.js';
import WhatsAppDevice from './whatsapp-device.model.js';
import MessageCampaign from './message-campaign.model.js';
import CampaignRecipient from './campaign-recipient.model.js';
import MessageTemplate from './message-template.model.js';

// Define associations
Contact.belongsToMany(Group, { through: ContactGroup, foreignKey: 'contactId' });
Group.belongsToMany(Contact, { through: ContactGroup, foreignKey: 'groupId' });

Contact.hasMany(CampaignRecipient, { foreignKey: 'contactId' });
CampaignRecipient.belongsTo(Contact, { foreignKey: 'contactId' });

MessageCampaign.hasMany(CampaignRecipient, { foreignKey: 'campaignId' });
CampaignRecipient.belongsTo(MessageCampaign, { foreignKey: 'campaignId' });

User.hasMany(Contact, { foreignKey: 'userId' });
Contact.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Group, { foreignKey: 'userId' });
Group.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(WhatsAppDevice, { foreignKey: 'userId' });
WhatsAppDevice.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(MessageCampaign, { foreignKey: 'userId' });
MessageCampaign.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(MessageTemplate, { foreignKey: 'createdBy' });
MessageTemplate.belongsTo(User, { foreignKey: 'createdBy' });

export {
  User,
  Contact,
  Group,
  ContactGroup,
  WhatsAppDevice,
  MessageCampaign,
  CampaignRecipient,
  MessageTemplate
};
