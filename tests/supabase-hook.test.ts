import { readFileSync } from 'fs'
import { describe, expect, it } from 'vitest'
import { reasonToAsk } from '../.claude/hooks/supabase-sql.mjs'

const allowed = [
  'select * from public.challenges',
  "select count(*), date_trunc('day', created_at) from waitlist where note = 'please delete me; drop it' group by 2",
  '-- drop old rows later\nselect 1; select 2;',
  'with d as (select id, updated_at from streaks) select max(updated_at) from d',
  "select pg_get_functiondef('public.record_attempt'::regproc)",
  'create table notes (id uuid primary key default gen_random_uuid(), user_id uuid references profiles(id) on delete cascade)',
  'CREATE UNIQUE INDEX i ON notes (user_id)',
  'create view v as select id from notes',
]
const asks = [
  'delete from waitlist',
  'DROP TABLE notes',
  'select 1; drop table notes',
  "insert into notes values ('a')",
  'update streaks set current_streak = 0',
  'with x as (delete from notes returning *) select * from x',
  'truncate notes',
  'alter table notes drop column id',
  'alter table notes add column a int',
  "select public.record_attempt('a', 'b', 1, 1, 'UTC')",
  'select "public"."count"(1)',
  'select public . count(1)',
  'select pg_terminate_backend(1)',
  'create table t as select wipe_everything()',
  'create or replace function f() returns int language sql as $$ select 1 $$',
  "create function f() returns void language sql as $$ select 'it''s'; delete from notes $$",
  "create view v as select $$ it's $$ as a; delete from notes; select 'x'",
  "select e'\\'; delete from notes; --'",
  '/* a /* b */ delete from notes */',
  "do $$ begin perform 1; end $$",
  'create role admin',
  'grant select on notes to anon',
  'explain analyze delete from notes',
  '',
  undefined,
]

describe('Supabase connector check', () => {
  it.each(allowed)('allows: %s', sql => expect(reasonToAsk(sql)).toBeNull())
  it.each(asks)('asks: %s', sql => expect(reasonToAsk(sql)).toBeTruthy())
  it('asks for the late answer migration', () => {
    expect(reasonToAsk(readFileSync('supabase/migrations/019_late_answers.sql', 'utf8'))).toBeTruthy()
  })
})
