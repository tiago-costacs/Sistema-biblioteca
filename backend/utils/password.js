const { randomBytes, scrypt, timingSafeEqual } = require('crypto');
const { promisify } = require('util');

const scryptAsync = promisify(scrypt);
const HASH_PREFIX = 'scrypt';
const KEY_LENGTH = 64;

async function hashPassword(password) {
    const salt = randomBytes(16).toString('hex');
    const hash = await scryptAsync(password, salt, KEY_LENGTH);

    return `${HASH_PREFIX}$${salt}$${hash.toString('hex')}`;
}

async function comparePassword(password, storedPassword) {
    if (!isHashedPassword(storedPassword)) {
        return password === storedPassword;
    }

    const [, salt, storedHash] = storedPassword.split('$');
    const hash = await scryptAsync(password, salt, KEY_LENGTH);
    const storedBuffer = Buffer.from(storedHash, 'hex');

    return storedBuffer.length === hash.length && timingSafeEqual(storedBuffer, hash);
}

function isHashedPassword(password) {
    return typeof password === 'string' && password.startsWith(`${HASH_PREFIX}$`);
}

module.exports = {
    hashPassword,
    comparePassword,
    isHashedPassword,
};
