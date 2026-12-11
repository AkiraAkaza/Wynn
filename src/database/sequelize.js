// Developed by thiendi

const { Sequelize } = require('sequelize');
const db = require('./connection');

const { database, user, password, host, port, ssl } = db.options;

const sequelize = new Sequelize(database, user, password, {
    dialect: 'postgres',
    host,
    port,
    logging: false,
    define: {
        timestamps: true,
    },
    pool: {
        max: Math.max(2, Math.floor(db.poolMax() / 2)),
        min: 0,
        acquire: 30000,
        idle: 10000
    },
    dialectOptions: { ssl },
    retry: {
        max: 5,
        match: [
            /SequelizeConnectionError/,
            /SequelizeConnectionRefusedError/,
            /SequelizeHostNotFoundError/,
            /SequelizeHostNotReachableError/,
            /SequelizeInvalidConnectionError/,
            /SequelizeConnectionTimedOutError/,
            /ECONNRESET/,
            /ECONNREFUSED/,
        ],
    }
});

module.exports = sequelize;
