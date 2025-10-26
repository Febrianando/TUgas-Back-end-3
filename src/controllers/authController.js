import pool from '../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

const isEmail = (str) => /.+@.+\..+/.test(str);

export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) return res.status(400).json({ message: 'username, email, dan password wajib diisi' });
    if (!isEmail(email)) return res.status(400).json({ message: 'Format email tidak valid' });
    if (password.length < 8) return res.status(400).json({ message: 'Password minimal 8 karakter' });
    const hashed = await bcrypt.hash(password, 10);
    const q = `INSERT INTO users (username, email, password) VALUES ($1,$2,$3) RETURNING id, username, email, role, avatar_url`;
    const { rows } = await pool.query(q, [username, email, hashed]);
    res.status(201).json({ message: 'User registered', user: rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: 'Username atau email sudah terdaftar' });
    res.status(500).json({ message: 'Error registering user', error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'email dan password wajib diisi' });
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (!rows.length) return res.status(404).json({ message: 'User tidak ditemukan' });
    const valid = await bcrypt.compare(password, rows[0].password);
    if (!valid) return res.status(401).json({ message: 'Kredensial salah' });
    const token = jwt.sign({ id: rows[0].id, email: rows[0].email, role: rows[0].role }, process.env.JWT_SECRET, { expiresIn: '2h' });
    res.json({ message: 'Login berhasil', token });
  } catch (err) {
    res.status(500).json({ message: 'Login gagal', error: err.message });
  }
};
