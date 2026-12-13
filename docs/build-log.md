# BakeDesk build log

Draft written from the GitHub history. Edit it so it says what really happened,
and add the hours spent and anything you learned.

## Team
- Minahil: frontend (React), test messages, build log
- Eman: backend (Node, Express, MongoDB), Docker and WAHA

## Day by day

### 3 Dec 2026
- Eman created the GitHub repository.

### 5 Dec 2026
- Eman: Express server connected to MongoDB Atlas. User model and login with JWT. Auth middleware.
- Minahil: installed Node, VS Code and Git. Learned clone, branch, commit, push and pull request.
- Minahil: first frontend (login and orders pages with sample data) and a menu page.
- Minahil: redesigned the login screen and added the dashboard with a sidebar.
- Minahil: added the approval queue screen.

### 6 Dec 2026
- Eman: menu, ingredients and recipes routes with Mongoose models.
- Minahil: added the orders screen with filter tabs.

### 7 Dec 2026
- Minahil: added the baking plan screen and the assistant chat screen.
- All six screens from the design PDF now exist, using sample data.

### 8 Dec 2026
- Eman: order model, order routes and the price calculator, with tests.

### 10 Dec 2026
- Eman: login connected to the real backend. Dashboard and Orders switched to real data.
- Minahil: set up `client/.env` and ran the backend locally for the first time.

### 11 to 13 Dec 2026
- Eman: started Docker (Chatwoot and WAHA) and added `infra/docker-compose.yml`.
- Eman: capacity and planning routes, a service key for n8n, seed data, order status rules.
- Minahil: wrote 20 test messages in `docs/test-messages.csv`.
- Minahil: connected the baking plan to `/api/planning/tomorrow`.
- Minahil: added the Menu and stock page (add a cake, update ingredient stock).

## Problems we hit and how we fixed them
| Problem | Cause | Fix |
|---|---|---|
| `npm` blocked in PowerShell | Windows blocks script files | Use `npm.cmd` |
| `Not a git repository` | Commands run in the wrong folder | Run Git inside the cloned `bakedesk` folder |
| `.env` not found | File created inside a nested folder | Move it next to `package.json` / `server.js` |
| `uri ... undefined` | Server could not read `server/.env` | Put the file in the right folder |
| Atlas "IP isn't whitelisted" | Laptop address not allowed | Allow `0.0.0.0/0` in Atlas Network Access |
| `git push` rejected | Local branch behind GitHub | `git pull` first, then push |

## Still to do
- [ ] Connect the Approvals screen to real draft orders
- [ ] Deploy: backend on Render, frontend on Vercel
- [ ] Docker, Chatwoot and WAHA working with the spare number
- [ ] n8n and Claude read WhatsApp messages
- [ ] Assistant route and Messages page
- [ ] Score the 20 test messages (record the result: __ / 20)
- [ ] Final report and demo video
