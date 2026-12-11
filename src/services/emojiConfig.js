const fs = require('node:fs');
const path = require('node:path');

const defaultsPath = path.join(__dirname, '..', 'media', 'emojis.json');
const statePath = path.join(__dirname, '..', 'media', 'emoji-state.json');

function readEmojiConfig() {
    const defaults = JSON.parse(fs.readFileSync(defaultsPath, 'utf8'));
    try {
        const state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
        return { ...defaults, ...state };
    } catch (error) {
        if (error.code === 'ENOENT') return defaults;
        throw error;
    }
}

function writeEmojiState(state) {
    const temporaryPath = `${statePath}.${process.pid}.tmp`;
    try {
        fs.writeFileSync(temporaryPath, JSON.stringify(state, null, 2) + '\n');
        fs.renameSync(temporaryPath, statePath);
    } finally {
        fs.rmSync(temporaryPath, { force: true });
    }
}

module.exports = { readEmojiConfig, writeEmojiState };
