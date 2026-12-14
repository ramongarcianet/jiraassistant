import { createHash, createPrivateKey, createPublicKey } from 'node:crypto';
import { readFileSync } from 'node:fs';

const keyPath = process.argv[2];
if (!keyPath) throw new Error('Private key path is required.');

const privateKey = createPrivateKey(readFileSync(keyPath));
const publicKey = createPublicKey(privateKey).export({ format: 'der', type: 'spki' });
const digest = createHash('sha256').update(publicKey).digest().subarray(0, 16);
const hex = digest.toString('hex');
const extensionId = [...hex].map((character) => String.fromCharCode(97 + Number.parseInt(character, 16))).join('');

process.stdout.write(extensionId);
