const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

const formatUser = (row, includePassword = false) => {
  if (!row) return null;
  const user = {
    _id: row.id,
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
  };
  if (includePassword) {
    user.password = row.password;
  }
  return user;
};

const findByEmail = async (email) => {
  const { rows } = await pool.query(
    'SELECT * FROM users WHERE email = $1 LIMIT 1',
    [email]
  );
  return formatUser(rows[0], true);
};

const findById = async (id) => {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  const { rows } = await pool.query(
    'SELECT id, name, email, role, created_at FROM users WHERE id = $1 LIMIT 1',
    [numericId]
  );
  return formatUser(rows[0], false);
};

const create = async ({ name, email, password, role = 'user' }) => {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [name, email, hashedPassword, role]
  );

  return formatUser(rows[0], false);
};

const matchPassword = async (enteredPassword, hashedPassword) => {
  return bcrypt.compare(enteredPassword, hashedPassword);
};

module.exports = {
  findByEmail,
  findById,
  create,
  matchPassword,
};
