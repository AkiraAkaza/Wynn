const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class GuildLanguage extends BaseModel {
    static init(sequelize) {
        super.init(
            {
                guildId: { type: DataTypes.STRING, primaryKey: true, allowNull: false },
                language: { type: DataTypes.STRING(10), allowNull: false },
            },
            {
                sequelize,
                modelName: 'GuildLanguage',
                tableName: 'guild_language',
                timestamps: true,
            }
        );
        return this;
    }
}

module.exports = GuildLanguage;
