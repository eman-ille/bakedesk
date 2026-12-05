# BakeDesk frontend

## Run it
    cd client
    npm install
    npm run dev
Open http://localhost:5173. With fake data on, any email and password will log in.

## Use the real backend
Copy .env.example to .env, set VITE_USE_MOCK=false, restart npm run dev.
When deploying to Vercel, add VITE_API_URL and VITE_USE_MOCK=false there.

## First upload (from the main bakedesk folder)
    git checkout main
    git pull
    git checkout -b frontend-start
    git add client
    git status          # no .env or node_modules should be listed
    git commit -m "Add frontend login and orders pages"
    git push -u origin frontend-start
Then on GitHub: Compare & pull request > Create pull request > Merge.

## Plan
- [ ] 1. Run the starter
- [ ] 2. Push it to GitHub
- [ ] 3. Connect real login
- [ ] 4. Menu page
- [ ] 5. Real orders list
- [ ] 6. Approvals page (Approve / Reject)
- [ ] 7. Dashboard (capacity, low stock, unpaid, sales chart)
- [ ] 8. Messages page and chat box
- [ ] 9. Deploy on Vercel
