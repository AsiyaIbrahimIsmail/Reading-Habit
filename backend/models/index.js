// Models index - imports all models and sets up associations
const sequelize = require('../config/database').sequelize;
const User = require('./User');
const Book = require('./Book');
const Note = require('./Note');
const ReadingSession = require('./ReadingSession');

// Set up associations
User.hasMany(Book, { foreignKey: 'userId', as: 'books' });
Book.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(Note, { foreignKey: 'userId', as: 'notes' });
Note.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Book.hasMany(Note, { foreignKey: 'bookId', as: 'notes' });
Note.belongsTo(Book, { foreignKey: 'bookId', as: 'book' });

User.hasMany(ReadingSession, { foreignKey: 'userId', as: 'sessions' });
ReadingSession.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Book.hasMany(ReadingSession, { foreignKey: 'bookId', as: 'sessions' });
ReadingSession.belongsTo(Book, { foreignKey: 'bookId', as: 'book' });

module.exports = {
  sequelize,
  User,
  Book,
  Note,
  ReadingSession
};