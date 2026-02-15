#!/usr/bin/env zsh

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
RUN_DIR="$ROOT_DIR/.run"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend-mobile"
BACKEND_PORT=8000

BACKEND_PID_FILE="$RUN_DIR/backend.pid"
FRONTEND_PID_FILE="$RUN_DIR/frontend.pid"
BACKEND_LOG_FILE="$RUN_DIR/backend.log"
FRONTEND_LOG_FILE="$RUN_DIR/frontend.log"

mkdir -p "$RUN_DIR"

usage() {
  cat <<'EOF'
Usage: ./start.sh <command>

Commands:
  start      Start backend + frontend-mobile
  stop       Stop backend + frontend-mobile
  restart    Restart backend + frontend-mobile
  status     Show process status
  logs       Tail both logs
  logs-back  Tail backend log
  logs-front Tail frontend log
EOF
}

is_running() {
  local pid_file="$1"
  if [[ ! -f "$pid_file" ]]; then
    return 1
  fi
  local pid
  pid="$(cat "$pid_file" 2>/dev/null || true)"
  [[ -n "$pid" ]] || return 1
  kill -0 "$pid" 2>/dev/null
}

kill_process_tree() {
  local pid="$1"
  local children child
  children="$(pgrep -P "$pid" 2>/dev/null || true)"
  for child in $children; do
    kill_process_tree "$child"
  done
  kill "$pid" 2>/dev/null || true
}

kill_port_listener() {
  local port="$1"
  if ! command -v lsof >/dev/null 2>&1; then
    return
  fi

  local pids pid
  pids="$(lsof -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null || true)"
  for pid in $pids; do
    kill_process_tree "$pid"
    kill -9 "$pid" 2>/dev/null || true
  done
}

start_backend() {
  if is_running "$BACKEND_PID_FILE"; then
    echo "backend already running (pid=$(cat "$BACKEND_PID_FILE"))"
    return
  fi

  local cmd
  if command -v uv >/dev/null 2>&1; then
    cmd="cd \"$BACKEND_DIR\" && uv run uvicorn src.server:app --host 127.0.0.1 --port $BACKEND_PORT --reload"
  elif [[ -x "$BACKEND_DIR/.venv/bin/python" ]]; then
    cmd="cd \"$BACKEND_DIR\" && .venv/bin/python -m uvicorn src.server:app --host 127.0.0.1 --port $BACKEND_PORT --reload"
  else
    cmd="cd \"$BACKEND_DIR\" && python3 -m uvicorn src.server:app --host 127.0.0.1 --port $BACKEND_PORT --reload"
  fi

  nohup bash -lc "$cmd" >>"$BACKEND_LOG_FILE" 2>&1 &
  echo $! >"$BACKEND_PID_FILE"
  echo "backend started (pid=$!, log=$BACKEND_LOG_FILE)"
}

start_frontend() {
  if is_running "$FRONTEND_PID_FILE"; then
    echo "frontend-mobile already running (pid=$(cat "$FRONTEND_PID_FILE"))"
    return
  fi

  local cmd
  if [[ -f "$FRONTEND_DIR/pnpm-lock.yaml" ]] && command -v pnpm >/dev/null 2>&1; then
    cmd="cd \"$FRONTEND_DIR\" && pnpm run dev:h5"
  else
    cmd="cd \"$FRONTEND_DIR\" && npm run dev:h5"
  fi

  nohup bash -lc "$cmd" >>"$FRONTEND_LOG_FILE" 2>&1 &
  echo $! >"$FRONTEND_PID_FILE"
  echo "frontend-mobile started (pid=$!, log=$FRONTEND_LOG_FILE)"
}

stop_one() {
  local name="$1"
  local pid_file="$2"
  local port="${3:-}"

  if ! is_running "$pid_file"; then
    rm -f "$pid_file"
    if [[ -n "$port" ]]; then
      kill_port_listener "$port"
    fi
    echo "$name not running"
    return
  fi

  local pid
  pid="$(cat "$pid_file")"
  kill_process_tree "$pid"

  for _ in {1..20}; do
    if ! kill -0 "$pid" 2>/dev/null; then
      break
    fi
    sleep 0.2
  done

  if kill -0 "$pid" 2>/dev/null; then
    kill_process_tree "$pid"
    kill -9 "$pid" 2>/dev/null || true
  fi

  if [[ -n "$port" ]]; then
    kill_port_listener "$port"
  fi

  rm -f "$pid_file"
  echo "$name stopped"
}

status_one() {
  local name="$1"
  local pid_file="$2"
  local log_file="$3"

  if is_running "$pid_file"; then
    echo "$name: running (pid=$(cat "$pid_file"), log=$log_file)"
  else
    echo "$name: stopped"
  fi
}

cmd="${1:-}"
case "$cmd" in
  start)
    start_backend
    start_frontend
    ;;
  stop)
    stop_one "frontend-mobile" "$FRONTEND_PID_FILE"
    stop_one "backend" "$BACKEND_PID_FILE" "$BACKEND_PORT"
    ;;
  restart)
    "$0" stop
    "$0" start
    ;;
  status)
    status_one "backend" "$BACKEND_PID_FILE" "$BACKEND_LOG_FILE"
    status_one "frontend-mobile" "$FRONTEND_PID_FILE" "$FRONTEND_LOG_FILE"
    ;;
  logs)
    touch "$BACKEND_LOG_FILE" "$FRONTEND_LOG_FILE"
    tail -n 120 -f "$BACKEND_LOG_FILE" "$FRONTEND_LOG_FILE"
    ;;
  logs-back)
    touch "$BACKEND_LOG_FILE"
    tail -n 120 -f "$BACKEND_LOG_FILE"
    ;;
  logs-front)
    touch "$FRONTEND_LOG_FILE"
    tail -n 120 -f "$FRONTEND_LOG_FILE"
    ;;
  *)
    usage
    exit 1
    ;;
esac
