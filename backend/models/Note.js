const { sequelize, DataTypes } = require('../config/database');

const Note = sequelize.define('Note', {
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
  title: {
    type: DataTypes.STRING(200),
    allowNull: false,
    field: 'title'
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
    field: 'content'
  },
  pageNumber: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'page_number'
  },
  noteType: {
    type: DataTypes.ENUM('note', 'quote', 'summary', 'idea'),
    defaultValue: 'note',
    field: 'note_type'
  },
  isFavorite: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_favorite'
  },
  tags: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'tags',
    get() {
      const value = this.getDataValue('tags');
      return value ? JSON.parse(value) : [];
    },
    set(value) {
      this.setDataValue('tags', JSON.stringify(value || []));
    }
  }
}, {
  tableName: 'notes',
  timestamps: true,
  underscored: true
});

module.exports = Note;