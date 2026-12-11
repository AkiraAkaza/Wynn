const { pool } = require('./pg');

async function initialize() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS temporary_moderation (
      key TEXT PRIMARY KEY,
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      role_id TEXT,
      ban_marker TEXT,
      run_at BIGINT NOT NULL
    )
  `);
  await pool.query('CREATE INDEX IF NOT EXISTS temporary_moderation_run_at ON temporary_moderation (run_at)');
}

async function listDue(now) {
  const { rows } = await pool.query(
    'SELECT key FROM temporary_moderation WHERE run_at <= $1 ORDER BY run_at, key LIMIT 50', [now]
  );
  return rows.map(row => row.key);
}

async function withJob(key, callback) {
  const connection = await pool.connect();
  let destroy = false;
  try {
    await connection.query('SELECT pg_advisory_lock(hashtextextended($1, 0))', [key]);
    const { rows: [job] } = await connection.query('SELECT * FROM temporary_moderation WHERE key = $1', [key]);
    const save = (job) => connection.query(`
      INSERT INTO temporary_moderation (key, guild_id, user_id, role_id, ban_marker, run_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (key) DO UPDATE SET ban_marker = EXCLUDED.ban_marker, run_at = EXCLUDED.run_at
    `, [key, job.guild_id, job.user_id, job.role_id, job.ban_marker, job.run_at]);
    const remove = () => connection.query('DELETE FROM temporary_moderation WHERE key = $1', [key]);
    return await callback(job, save, remove);
  } finally {
    try {
      await connection.query('SELECT pg_advisory_unlock(hashtextextended($1, 0))', [key]);
    } catch {
      destroy = true;
    }
    connection.release(destroy);
  }
}

module.exports = { initialize, listDue, withJob };
