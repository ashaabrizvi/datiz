// Decides whether SQL sent through the Supabase connector may run without asking the owner.
// Reads and plain CREATE statements are allowed. Anything that changes or removes data, or that
// this script does not fully recognise, asks first. When in doubt it asks.
import { pathToFileURL } from 'node:url'

const WRITES = /\b(insert|update|delete|merge|truncate|drop|alter|grant|revoke|execute|perform|call|copy|into)\b/i
const CREATE_OK = /^create (?:(?:unlogged |temp |temporary )?table|(?:unique )?index|view|materialized view|schema|type|sequence|function)\b/i

// Words that can stand before "(" without being a function call.
const KEYWORDS = 'select from where and or not in any all some exists as on using over filter group by distinct values with materialized lateral when then else case join having union except intersect limit offset order partition within between like ilike is array row interval numeric decimal varchar char rollup cube sets explain'
// Built-in functions that only read. A function outside this list may write, so it asks.
const READ_ONLY = 'count sum avg min max round floor ceil abs mod power sqrt coalesce nullif greatest least now date_trunc date_part extract age to_char to_date to_timestamp to_number make_date generate_series cast lower upper initcap length trim btrim ltrim rtrim substring substr left right replace regexp_replace regexp_matches regexp_match split_part position strpos concat concat_ws format md5 string_agg array_agg array_length cardinality unnest array_to_string string_to_array row_number rank dense_rank ntile lag lead first_value last_value percentile_cont percentile_disc json_agg jsonb_agg json_object_agg jsonb_object_agg json_build_object jsonb_build_object jsonb_array_elements jsonb_array_elements_text jsonb_array_length jsonb_object_keys jsonb_each jsonb_each_text jsonb_typeof to_json to_jsonb row_to_json bool_and bool_or pg_get_functiondef pg_get_viewdef pg_get_indexdef pg_get_constraintdef pg_get_expr pg_get_function_identity_arguments pg_size_pretty pg_total_relation_size pg_relation_size pg_table_size has_function_privilege has_table_privilege has_column_privilege has_schema_privilege current_setting obj_description col_description format_type version current_database current_schema'
const SAFE_CALLS = new Set(`${KEYWORDS} ${READ_ONLY}`.split(' '))

/** Removes comments and text values, and keeps the words inside $$ function bodies $$. */
function clean(sql) {
  const parts = /--[^\n]*|\/\*[\s\S]*?\*\/|'(?:[^']|'')*'|"(?:[^"]|"")*"|(\$(?:[A-Za-z_]\w*)?\$)([\s\S]*?)\1/g
  return sql
    .replace(parts, (m, tag, body) => {
      if (tag) return ` ${body.replace(/;/g, ' ')} `
      if (m[0] === "'") return " '' "
      if (m[0] === '"') return m.slice(1, -1).replace(/[^\p{L}\p{N}_]/gu, '_')
      return ' '
    })
    .replace(/\s*\.\s*/g, '.')
    .replace(/\s+/g, ' ')
}

function unknownCall(sql) {
  for (const [, name] of sql.matchAll(/([\p{L}\p{N}_$.]+)\s*\(/gu)) {
    if (!SAFE_CALLS.has(name.toLowerCase().replace(/^pg_catalog\./, ''))) return name
  }
  return null
}

/** Returns null when the SQL may run without asking, otherwise the reason to ask. */
export function reasonToAsk(sql) {
  if (typeof sql !== 'string' || !sql.trim()) return 'no SQL found'
  // Escape strings and unicode names can hide text from this script.
  if (/\be'|u&['"]/i.test(sql)) return 'it uses escaped text'
  const statements = clean(sql).split(';').map(s => s.trim()).filter(Boolean)
  if (statements.length === 0) return 'no SQL found'
  for (const raw of statements) {
    // "ON DELETE CASCADE" in a new table is a rule for later, not a delete now.
    const s = /^create (unlogged |temp |temporary )?table\b/i.test(raw)
      ? raw.replace(/\bon (delete|update) (cascade|restrict|no action|set null|set default)\b/gi, '')
      : raw
    const write = WRITES.exec(s)
    if (write) return `it contains ${write[1].toUpperCase()}`
    if (/^create or replace\b/i.test(s)) return 'it can overwrite something that exists'
    if (/^create\b/i.test(s)) {
      if (!CREATE_OK.test(s)) return 'it creates something other than a table, index, view, type or function'
      // These run their query straight away, so check it like a SELECT.
      const body = /^create (?:(?:unlogged |temp |temporary )?table|materialized view)\b.*?\bas\b(.*)$/i.exec(s)
      const call = body && unknownCall(body[1])
      if (call) return `it calls ${call}()`
    } else if (/^(select|with|explain|show)\b/i.test(s)) {
      const call = unknownCall(s.replace(/^with (recursive )?\w+ ?\(/i, 'with '))
      if (call) return `it calls ${call}(), which may change data`
    } else {
      return `it starts with ${s.split(' ')[0].toUpperCase()}`
    }
  }
  return null
}

async function main() {
  let reason
  try {
    let input = ''
    for await (const chunk of process.stdin) input += chunk
    reason = reasonToAsk(JSON.parse(input).tool_input?.query)
  } catch {
    reason = 'the SQL could not be checked'
  }
  console.log(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: reason ? 'ask' : 'allow',
      permissionDecisionReason: reason ? `Supabase: please check this SQL, because ${reason}.` : 'Supabase: read or plain create only.',
    },
  }))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
