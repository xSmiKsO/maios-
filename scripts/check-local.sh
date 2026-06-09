#!/usr/bin/env bash
set -euo pipefail

if ! docker compose ps --status running >/dev/null 2>&1; then
  echo "Docker compose services are not running"
  exit 1
fi

if ! docker exec maios-postgres psql -U maios -d maios -c 'select 1;' >/dev/null; then
  echo "PostgreSQL is not reachable"
  exit 1
fi

if ! docker exec maios-redis redis-cli ping | grep -q '^PONG$'; then
  echo "Redis is not reachable"
  exit 1
fi

check_tcp() {
  local host="$1"
  local port="$2"
  if ! node -e "const net=require('node:net'); const s=net.createConnection({host: '${host}', port: ${port}}, ()=>{s.end(); process.exit(0)}); s.on('error', ()=>process.exit(1));"; then
    echo "TCP check failed for ${host}:${port}"
    exit 1
  fi
}

check_tcp "127.0.0.1" 4000
check_tcp "127.0.0.1" 3001

if ! docker exec maios-postgres psql -U maios -d maios -c "select 1 from \"_prisma_migrations\" where migration_name = '20260609120000_initial' limit 1;" >/dev/null; then
  echo "Baseline migration is not recorded"
  exit 1
fi

check_min_count() {
  local table="$1"
  local minimum="$2"
  local count
  count="$(docker exec maios-postgres psql -U maios -d maios -Atc "select count(*) from \"${table}\";")"
  if [ "${count}" -lt "${minimum}" ]; then
    echo "Table ${table} has ${count}, expected at least ${minimum}"
    exit 1
  fi
}

check_min_count "User" 1
check_min_count "Project" 1
check_min_count "Company" 1
check_min_count "Contact" 1
check_min_count "Document" 1
check_min_count "RequestBrief" 1
check_min_count "MarketBrief" 1
check_min_count "ConceptNote" 1
check_min_count "Task" 1
check_min_count "Decision" 1

node -e "const base='http://127.0.0.1'; const check=async (url)=>{const r=await fetch(url); if(r.status!==200) throw new Error(url+' -> '+r.status);}; Promise.all([check(base+':4000/health'), check(base+':4000/docs'), check(base+':3001')]).then(()=>console.log('http checks passed')).catch(err=>{console.error(err); process.exit(1);});"

echo "local environment looks healthy"
