# Lab 4 — Reports API

JOIN Explanations
- **Users with Roles (INNER JOIN):** Shows users only if they have a matching role.
- **Users with Profiles (LEFT JOIN):** Shows all users, even if they don’t have a profile.
- **Roles Right Join (RIGHT JOIN):** Shows all roles, even if no user is assigned.
- **Profiles Full Outer (FULL OUTER JOIN):** Combines users + profiles, showing all, with NULLs where missing.
- **User-Role Combos (CROSS JOIN):** All possible combinations of users and roles.
- **Referrals (SELF JOIN):** Users who referred other users.
- **Latest Login (JOIN + aggregate):** Shows the last login date for each user.

---

API Endpoints
- `GET /api/reports/users-with-roles` → list users and their roles  
- `GET /api/reports/users-with-profiles` → list users and their profiles  
- `GET /api/reports/roles-right-join` → roles with or without users  
- `GET /api/reports/profiles-full-outer` → profiles and users combined  
- `GET /api/reports/user-role-combos` → all possible user-role pairs  
- `GET /api/reports/referrals` → who referred who  
- `GET /api/reports/latest-login` → latest login info for each user  

---

Setup Instructions
1. Clone the repo:
   ```bash
   git clone https://github.com/your-username/Lab4-Reports-API.git
