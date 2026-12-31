// ONLY for a disposable, local restored database. No production connection is accepted.
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { encryptSensitive, decryptSensitive } from '../lib/team/sensitiveCrypto.server.ts'
import { parseKeyring } from '../lib/team/sensitiveKeyring.ts'
import { contactFields, billingFields, travelFields } from '../lib/team/customerFieldCodec.ts'

const specs = [
  ['team_queries','id',contactFields],
  ['team_customer_billing_details','query_id',billingFields],
  ['team_query_travel_details','query_id',travelFields]
]
const literal = v => v === null ? 'NULL' : "'" + String(v).replaceAll("'", "''") + "'"
const sql = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const rotate = process.argv[2] === '--rotate'
function main() {
  const raw = process.env.MT_REHEARSAL_DB_URL
  if (!raw || process.env.MT_DISPOSABLE_DATABASE !== 'YES') throw new Error('Disposable rehearsal database not explicitly selected.')
  const url = new URL(raw)
  if (!['postgres:','postgresql:'].includes(url.protocol) || !['localhost','127.0.0.1','[::1]'].includes(url.hostname) || !/^\/mt_security_rehearsal(?:_[a-z0-9_]+)?$/.test(url.pathname) || url.search || url.hash)
    throw new Error('Only an explicitly named local rehearsal database is accepted.')
  const keys = parseKeyring(process.env.MT_ENCRYPTION_ACTIVE_KEY,process.env.MT_ENCRYPTION_KEYRING)
  // psql receives connection information via environment, never command-line arguments.
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('PG')))
  delete env.MT_ENCRYPTION_KEYRING; delete env.MT_ENCRYPTION_ACTIVE_KEY; delete env.MT_REHEARSAL_DB_URL
  env.PGDATABASE = raw
  env.PGOPTIONS = '-c statement_timeout=120000 -c lock_timeout=5000 -c standard_conforming_strings=on'
  function run(statement) {
    const p = spawnSync('psql',['-X','-A','-t','-q','-w','-v','ON_ERROR_STOP=1'],{env,input:statement,encoding:'utf8',maxBuffer:32*1024*1024,timeout:180000})
    // Do not print stderr, SQL or raw rows: error details can include personal data.
    if (p.status !== 0 || p.error) throw new Error('Database command failed. Inspect only sanitized diagnostics on the isolated database.')
    return p.stdout.trim()
  }
  const db = run('select current_database();')
  if (db !== url.pathname.slice(1)) throw new Error('Database identity mismatch.')
  const installed = run("select to_regprocedure('public.mt_customer_contact(uuid,uuid,uuid)') is not null;") === 't'
  if (installed !== rotate) throw new Error('Incorrect migration state for requested operation.')
  let total = 0
  const updates = []
  for (const [table,id,fields] of specs) {
    const columns = fields.map(f => `${literal(f)},to_jsonb(r)->${literal(f)}`).join(',')
    const remove = `ARRAY[${fields.map(literal).join(',')}]::text[]`
    const fingerprint = `md5((to_jsonb(r)-${remove})::text)`
    const result = run(`select coalesce(jsonb_agg(jsonb_build_object('id',r.${id},'version',r.xmin::text,'fingerprint',${fingerprint},'values',jsonb_build_object(${columns}))),'[]'::jsonb) from public.${table} r;`)
    const rows = JSON.parse(result)
    if (!Array.isArray(rows)) throw new Error('Invalid source snapshot.')
    total += rows.length
    updates.push(`do $$ begin if (select count(*) from public.${table}) <> ${rows.length} then raise exception 'Source row count changed'; end if; end $$;`)
    for (const row of rows) {
      if (!/^[a-f0-9-]{36}$/.test(row.id) || !/^\d+$/.test(row.version) || !/^[a-f0-9]{32}$/.test(row.fingerprint)) throw new Error('Unexpected source identity.')
      const values = fields.map(field => {
        const value = row.values[field]
        if (value === null) return `${field}=NULL`
        if (typeof value !== 'string') throw new Error('Unexpected protected field type.')
        const scope = [table,row.id,field]
        // Never treat malformed ciphertext as plaintext. Rotation requires every non-null value to decrypt.
        const plain = rotate || value.startsWith('v1.') ? decryptSensitive(value,scope,keys.resolve) : value
        const protectedValue = encryptSensitive(plain,scope,keys.active,keys.current)
        if (decryptSensitive(protectedValue,scope,keys.resolve) !== plain) throw new Error('Round-trip mismatch.')
        return `${field}=${literal(protectedValue)}`
      })
      updates.push(`do $$ declare n integer; begin update public.${table} r set ${values.join(',')} where r.${id}=${literal(row.id)}::uuid and r.xmin::text=${literal(row.version)} and ${fingerprint}=${literal(row.fingerprint)}; get diagnostics n=row_count; if n<>1 then raise exception 'Source changed'; end if; if not exists(select from public.${table} r where r.${id}=${literal(row.id)}::uuid and ${fingerprint}=${literal(row.fingerprint)}) then raise exception 'Non-protected fields changed'; end if; end $$;`)
    }
  }
  const assertions = sql('./verify.sql')
  run(`begin; lock table public.team_queries,public.team_customer_billing_details,public.team_query_travel_details in access exclusive mode; ${rotate?'':sql('./prepare.sql')}\n${updates.join('\n')}\n${rotate?'':sql('./enforce.sql')}\n${assertions}\ncommit;`)
  // Verify committed rows decrypt with the same keyring, without printing values.
  let checked = 0
  for (const [table,id,fields] of specs) {
    const columns = fields.map(f => `${literal(f)},to_jsonb(r)->${literal(f)}`).join(',')
    const rows=JSON.parse(run(`select coalesce(jsonb_agg(jsonb_build_object('id',r.${id},'values',jsonb_build_object(${columns}))),'[]'::jsonb) from public.${table} r;`))
    for(const row of rows) for(const f of fields) if(row.values[f]!==null) { decryptSensitive(row.values[f],[table,row.id,f],keys.resolve); checked++ }
  }
  console.log(`Rehearsal ${rotate?'rotation':'migration'} committed: ${total} rows; ${checked} non-null encrypted fields verified. No values printed.`)
}
try { main() } catch (error) { console.error('REHEARSAL STOPPED:',error.message); process.exitCode=1 }
