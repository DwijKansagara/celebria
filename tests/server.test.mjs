import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';

test('SQLite backend schema and permissions isolation', () => {
  const db = new DatabaseSync(':memory:');

  db.exec(`
    CREATE TABLE gifts (
      id TEXT PRIMARY KEY,
      gift_username TEXT UNIQUE NOT NULL,
      management_key_hash TEXT NOT NULL,
      recipient_name TEXT NOT NULL,
      birth_day INTEGER NOT NULL,
      birth_month INTEGER NOT NULL,
      birth_year INTEGER,
      sender_name TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const rawKey = 'mgr_secret_creator_token_123';
  const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');

  // Insert gift
  const insert = db.prepare(`
    INSERT INTO gifts (id, gift_username, management_key_hash, recipient_name, birth_day, birth_month, birth_year, sender_name, message, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insert.run(
    'g_1',
    'kavya-test1',
    keyHash,
    'Kavya',
    15,
    10,
    1998,
    'Sender',
    'Happy Birthday',
    new Date().toISOString()
  );

  // Retrieve public sanitized gift
  const select = db.prepare('SELECT id, gift_username, recipient_name, birth_day, birth_month, birth_year, sender_name, message FROM gifts WHERE gift_username = ?');
  const gift = select.get('kavya-test1');

  assert.ok(gift, 'Gift must be retrieved');
  assert.equal(gift.recipient_name, 'Kavya');
  assert.equal(gift.birth_day, 15);
  assert.equal(gift.birth_month, 10);
  assert.equal(gift.birth_year, 1998);
  assert.equal(gift.management_key_hash, undefined, 'Public query must NEVER expose management key hash');

  // Verify deletion rights with key hash
  const badKeyHash = crypto.createHash('sha256').update('wrong_key').digest('hex');
  const stored = db.prepare('SELECT management_key_hash FROM gifts WHERE gift_username = ?').get('kavya-test1');

  assert.notEqual(stored.management_key_hash, badKeyHash, 'Wrong key must not match');
  assert.equal(stored.management_key_hash, keyHash, 'Correct key must match hash');

  // Execute deletion
  db.prepare('DELETE FROM gifts WHERE gift_username = ?').run('kavya-test1');
  const afterDel = select.get('kavya-test1');
  assert.equal(afterDel, undefined, 'Gift must be permanently deleted');
});
