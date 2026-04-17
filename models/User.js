import { DataTypes, Model } from 'sequelize';
import bcrypt from 'bcryptjs';
import { sequelize } from '@/lib/db.js';

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS || 10);

class User extends Model {
  async verifyPassword(plain) {
    return bcrypt.compare(plain, this.password);
  }

  toSafeJSON() {
    const { id, name, email, created_at, updated_at } = this.get({ plain: true });
    return { id, name, email, created_at, updated_at };
  }
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
      validate: { notEmpty: true, len: [1, 120] },
    },
    email: {
      type: DataTypes.STRING(190),
      allowNull: false,
      unique: true,
      validate: { isEmail: true, notEmpty: true },
      set(value) {
        this.setDataValue('email', String(value || '').trim().toLowerCase());
      },
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: { notEmpty: true, len: [6, 255] },
    },
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'befree_users',
    timestamps: true,
    underscored: true,
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) user.password = await bcrypt.hash(user.password, SALT_ROUNDS);
      },
      beforeUpdate: async (user) => {
        if (user.changed('password')) {
          user.password = await bcrypt.hash(user.password, SALT_ROUNDS);
        }
      },
    },
    defaultScope: {
      attributes: { exclude: ['password'] },
    },
    scopes: {
      withPassword: { attributes: { include: ['password'] } },
    },
  }
);

export default User;
