const { sequelize, DataTypes } = require('../config/database');

const Book = sequelize.define('Book', {
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'user_id'
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false,
    field: 'title'
  },
  author: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'author'
  },
  genre: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'genre'
  },
  totalPages: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'total_pages'
  },
  currentPage: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    field: 'current_page'
  },
  status: {
    type: DataTypes.ENUM('want_to_read', 'currently_reading', 'completed', 'abandoned'),
    defaultValue: 'want_to_read',
    field: 'status'
  },
  rating: {
    type: DataTypes.DECIMAL(2, 1),
    allowNull: true,
    field: 'rating'
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'start_date'
  },
  finishDate: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'finish_date'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'description'
  },
  coverImage: {
    type: DataTypes.STRING(255),
    allowNull: true,
    defaultValue: '',
    field: 'cover_image'
  },
  pdfFile: {
    type: DataTypes.STRING(255),
    allowNull: true,
    defaultValue: '',
    field: 'pdf_file'
  }
}, {
  tableName: 'books',
  timestamps: true,
  underscored: true
});

module.exports = Book;