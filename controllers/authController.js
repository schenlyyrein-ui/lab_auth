const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

function signToken(user) {
  const jti = uuidv4().replace(/-/g, '').slice(0, 32);
  const payload = { sub: user.id, email: user.email, role: user.role || 'student', jti };
  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES || '1h' });
  return { token, jti };
}

exports.signup = (req, res) => {
  const { email, password, full_name, role } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password are required' });

  const hash = bcrypt.hashSync(password, 10);
  const sql = 'INSERT INTO users (email, password_hash, full_name, role) VALUES (?, ?, ?, ?)';
  db.query(sql, [email, hash, full_name || null, role || 'student'], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'email already registered' });
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ message: 'signup successful', userId: result.insertId });
  });
};

exports.login = (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password are required' });

  db.query('SELECT id, email, password_hash, role FROM users WHERE email=? LIMIT 1', [email], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!rows.length) return res.status(401).json({ error: 'invalid credentials' });

    const user = rows[0];
    const ok = bcrypt.compareSync(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'invalid credentials' });

    const { token } = signToken(user);
    res.json({ message: 'login successful', token, profile: { id: user.id, email: user.email, role: user.role } });
  });
};

exports.logout = (req, res) => {
  const authHeader = req.headers['authorization'] || '';
  const [, token] = authHeader.split(' ');
  if (!token) return res.status(400).json({ error: 'missing bearer token' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const expiresAt = new Date(payload.exp * 1000);
    db.query('INSERT IGNORE INTO revoked_tokens (jti, expires_at) VALUES (?, ?)', [payload.jti, expiresAt], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'logout successful (token revoked)' });
    });
  } catch {
    return res.status(401).json({ error: 'invalid or expired token' });
  }
};

exports.profile = (req, res) => {
  res.json({ id: req.user.id, email: req.user.email, role: req.user.role });
};

// === INNER JOIN example (implement this one first) ===
// exports.usersWithRoles = (req, res) => {
//   const sql = `
//     SELECT u.id, u.email, r.role_name
//     FROM users u
//     INNER JOIN user_roles ur ON ur.user_id = u.id
//     INNER JOIN roles r ON r.id = ur.role_id
//     ORDER BY u.id, r.role_name;
//   `;
//   db.query(sql, [], (err, rows) => {
//     if (err) return res.status(500).json({ error: err.message });
//     return res.json(rows);
//   });
// };

// === LEFT JOIN ===
// exports.usersWithProfiles = (req, res) => {
//   const sql = `
//     SELECT u.id, u.email, p.phone, p.city, p.country
//     FROM users u
//     LEFT JOIN profiles p ON p.user_id = u.id
//     ORDER BY u.id;
//   `;
//   db.query(sql, [], (err, rows) => {
//     if (err) return res.status(500).json({ error: err.message });
//     return res.json(rows);
//   });
// };

// === RIGHT JOIN ===
// exports.rolesRightJoin = (req, res) => {
//   const sql = `
//     SELECT r.role_name, u.id AS user_id, u.email
//     FROM users u
//     RIGHT JOIN user_roles ur ON ur.user_id = u.id
//     RIGHT JOIN roles r ON r.id = ur.role_id
//     ORDER BY r.role_name, user_id;
//   `;
//   db.query(sql, [], (err, rows) => {
//     if (err) return res.status(500).json({ error: err.message });
//     return res.json(rows);
//   });
// };

// === FULL OUTER (UNION) ===
// exports.profilesFullOuter = (req, res) => {
//   const sql = `
//     SELECT u.id AS user_id, u.email, p.id AS profile_id
//     FROM users u
//     LEFT JOIN profiles p ON p.user_id = u.id
//     UNION
//     SELECT u.id AS user_id, u.email, p.id AS profile_id
//     FROM users u
//     RIGHT JOIN profiles p ON p.user_id = u.id
//     ORDER BY user_id;
//   `;
//   db.query(sql, [], (err, rows) => {
//     if (err) return res.status(500).json({ error: err.message });
//     return res.json(rows);
//   });
// };

// === CROSS JOIN ===
// exports.userRoleCombos = (req, res) => {
//   const sql = `
//     SELECT u.id AS user_id, u.email, r.role_name
//     FROM users u
//     CROSS JOIN roles r
//     ORDER BY u.id, r.role_name;
//   `;
//   db.query(sql, [], (err, rows) => {
//     if (err) return res.status(500).json({ error: err.message });
//     return res.json(rows);
//   });
// };

// === SELF JOIN (referrals) ===
// exports.referrals = (req, res) => {
//   const sql = `
//     SELECT ref.referrer_user_id, u1.email AS referrer_email,
//            ref.referred_user_id, u2.email AS referred_email, ref.referred_at
//     FROM referrals ref
//     INNER JOIN users u1 ON u1.id = ref.referrer_user_id
//     INNER JOIN users u2 ON u2.id = ref.referred_user_id
//     ORDER BY ref.referred_at DESC;
//   `;
//   db.query(sql, [], (err, rows) => {
//     if (err) return res.status(500).json({ error: err.message });
//     return res.json(rows);
//   });
// };

// === Latest login per user ===
// exports.latestLogin = (req, res) => {
//   const sql = `
//     SELECT u.id, u.email, la.ip_address, la.occurred_at
//     FROM users u
//     LEFT JOIN (
//       SELECT user_id, ip_address, occurred_at
//       FROM login_audit la1
//       WHERE occurred_at = (
//         SELECT MAX(occurred_at) FROM login_audit la2 WHERE la2.user_id = la1.user_id
//       )
//     ) la ON la.user_id = u.id
//     ORDER BY u.id;
//   `;
//   db.query(sql, [], (err, rows) => {
//     if (err) return res.status(500).json({ error: err.message });
//     return res.json(rows);
//   });
// };
