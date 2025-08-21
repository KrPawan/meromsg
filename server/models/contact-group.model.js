import { DataTypes } from 'sequelize';
import sequelize from '../db-config/database.js';

const ContactGroup = sequelize.define('ContactGroup', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  contactId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  groupId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'contact_groups',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['contactId', 'groupId']
    }
  ]
});

export default ContactGroup;
