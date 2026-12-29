// Copies /share/pawbby.db to this add-on, but only while the add-on has no users yet.
// The add-on does not start when the import fails, so nobody sets up an empty one by mistake.
import fs from 'node:fs'
import { createRequire } from 'node:module'

const { createClient } = createRequire('/app/web/package.json')('@libsql/client')
const SOURCE = '/share/pawbby.db'
const TARGET = '/data/pawbby.db'
const TEMP = '/data/import.db'

async function countRows(file, tables) {
  const db = createClient({ url: `file:${file}` })
  try {
    const counts = {}
    for (const table of tables) {
      counts[table] = Number((await db.execute(`SELECT COUNT(*) AS n FROM "${table}"`)).rows[0].n)
    }
    return counts
  } finally {
    db.close()
  }
}

async function hasUsers() {
  if (!fs.existsSync(TARGET)) return false
  const db = createClient({ url: `file:${TARGET}` })
  try {
    const table = await db.execute(`SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'User'`)
    if (!table.rows.length) return false
  } finally {
    db.close()
  }
  return (await countRows(TARGET, ['User'])).User > 0
}

async function importDatabase() {
  if (!fs.existsSync(SOURCE)) return
  if (await hasUsers()) {
    console.log(`[Import] This add-on already has data, so ${SOURCE} is not used. You can delete that file.`)
    return
  }

  // Check a copy, and only put it in place when it is complete
  fs.rmSync(TEMP, { force: true })
  fs.copyFileSync(SOURCE, TEMP)
  try {
    const db = createClient({ url: `file:${TEMP}` })
    try {
      const check = (await db.execute('PRAGMA integrity_check')).rows[0].integrity_check
      if (check !== 'ok') throw new Error(`the database is damaged (${check})`)
    } finally {
      db.close()
    }
    const counts = await countRows(TEMP, ['User', 'Device', 'Pet', 'LitterEvent'])
    if (!counts.User) throw new Error('the database has no users')
    for (const suffix of ['-journal', '-wal', '-shm']) fs.rmSync(TARGET + suffix, { force: true })
    fs.renameSync(TEMP, TARGET)
    console.log(`[Import] Imported ${counts.User} user(s), ${counts.Device} litter box(es), ${counts.Pet} cat(s) and ${counts.LitterEvent} event(s).`)
    console.log(`[Import] You can delete ${SOURCE} now. It contains the keys of your litter box.`)
  } finally {
    for (const suffix of ['', '-journal', '-wal', '-shm']) fs.rmSync(TEMP + suffix, { force: true })
  }
}

importDatabase().catch((error) => {
  console.error(`[Import] Could not import ${SOURCE}: ${error.message}`)
  console.error('[Import] Nothing was changed. Replace the file, or delete it to start without your old data.')
  process.exit(1)
})
