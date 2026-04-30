const { sequelize, DataTypes } = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
  username: {
    type: DataTypes.STRING(30),
    allowNull: false,
    field: 'username'
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'email'
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'password'
  },
  firstName: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'first_name'
  },
  lastName: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'last_name'
  },
  avatar: {
    type: DataTypes.STRING(255),
    allowNull: true,
    defaultValue: '',
    field: 'avatar'
  },
  bio: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'bio'
  },
  favoriteGenres: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'favorite_genres',
    get() {
      const value = this.getDataValue('favoriteGenres');
      return value ? JSON.parse(value) : [];
    },
    set(value) {
      this.setDataValue('favoriteGenres', JSON.stringify(value || []));
    }
  },
  readingGoal: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
    field: 'reading_goal'
  }
}, {
  tableName: 'users',
  timestamps: true,
  underscored: true,
  hooks: {
    beforeCreate: async (user) => {
      if (user.password) {
        user.password = await bcrypt.hash(user.password, 12);
      }
    }
  }
});

User.prototype.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = User;