// Developed by thiendi
// Shared connection settings for Sequelize and the raw query pool.

const config = require('../settings/index.js');

const { name, user, password, port } = config.DATABASE;
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('DB_PORT must be an integer between 1 and 65535.');
}

const options = { host: '127.0.0.1', port, database: name, user, password, ssl: false };
const poolMax = () => Math.max(2, Number(process.env.DB_POOL_MAX) || 10);

module.exports = { options, poolMax };
