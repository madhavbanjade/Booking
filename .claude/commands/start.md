---
description: Start backend (:8000), website (:3000) and admin (:3001) as background tasks in this session (no windows)
---

Start all three apps inside this Claude session. Do not open terminal windows and do not run `start.cmd`.

1. Check ports 8000, 3000 and 3001 with `netstat -ano | grep -E ":(8000|3000|3001) .*LISTENING"`. If a port is already
   taken, tell the owner which process holds it (it may be a Codex/Orca worktree server) and skip that app. Never kill
   it without asking.
2. Start each free app with the Bash tool and `run_in_background: true`, three separate calls in one message:
   - Backend: `cd /c/Users/Admin/booking_project/backend && DISABLE_SQLALCHEMY_CEXT_RUNTIME=1 .venv/Scripts/python -m uvicorn app.main:app --reload --port 8000`
   - Website: `cd /c/Users/Admin/booking_project/website && npm run dev`
   - Admin: `cd /c/Users/Admin/booking_project/admin && npm run dev`
   `next dev` sometimes exits with code 1 on its first run after showing a Next.js security notice. If the admin or
   website task exits like that, start the same command once more; the second run keeps going. Do not run the upgrade
   command the notice suggests: mention the notice to the owner and let them decide.
3. Wait until they answer: `for u in http://localhost:8000/health http://localhost:3000/ http://localhost:3001/auth; do curl -s -m 120 --retry 30 --retry-delay 2 --retry-connrefused -o /dev/null -w "%{http_code} $u\n" $u; done`
4. Report each app's status and URL: backend http://localhost:8000, website http://localhost:3000, admin http://localhost:3001.
   If one is not 200, read its background task output and report the error.

The servers stop when this Claude session ends.
