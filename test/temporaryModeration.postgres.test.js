const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { test } = require('node:test');

test('PostgreSQL persists expirations and serializes concurrent changes to a job', {
  skip: process.env.WYNN_TEST_POSTGRES !== '1',
}, async () => {
  const { pool } = require('../src/database/pg');
  const store = require('../src/database/temporaryModeration');
  const key = `test:${randomUUID()}`;
  const runAt = Date.now() + 30 * 86_400_000;
  const job = { guild_id: 'test-guild', user_id: 'test-user', role_id: 'test-role', ban_marker: null, run_at: runAt };
  try {
    await store.initialize();
    let firstSaved;
    const saved = new Promise(resolve => { firstSaved = resolve; });
    let releaseFirst;
    const release = new Promise(resolve => { releaseFirst = resolve; });
    const first = store.withJob(key, async (previous, save) => {
      assert.equal(previous, undefined);
      await save(job);
      firstSaved();
      await release;
    });
    await Promise.race([saved, first]);
    const second = store.withJob(key, async (previous, save) => {
      assert.equal(Number(previous.run_at), runAt);
      await save({ ...previous, run_at: runAt + 1 });
    });
    releaseFirst();
    await Promise.all([first, second]);

    assert.equal((await store.listDue(runAt)).includes(key), false);
    assert.equal((await store.listDue(runAt + 1)).includes(key), true);
    await store.withJob(key, async (stored, save, remove) => {
      assert.equal(stored.role_id, job.role_id);
      await remove();
    });
    assert.equal((await store.listDue(runAt + 1)).includes(key), false);
  } finally {
    await pool.query('DELETE FROM temporary_moderation WHERE key = $1', [key]).catch(() => {});
    await pool.end();
  }
});
