const { sequelize, DataTypes } = require('../config/database');

const ReadingSession = sequelize.define('ReadingSession', {
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'user_id'
  },
  bookId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'book_id'
  },
  date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'date'
  },
  startPage: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'start_page'
  },
  endPage: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'end_page'
  },
  timeSpent: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'time_spent'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'notes'
  }
}, {
  tableName: 'reading_sessions',
  timestamps: true,
  underscored: true
});

module.exports = ReadingSession;