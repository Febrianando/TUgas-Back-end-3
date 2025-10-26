import pool from '../config/db.js';
import cloudinary from '../config/cloudinary.js';
import streamifier from 'streamifier';
import bcrypt from 'bcryptjs';

const isEmail = (str) => /.+@.+\..+/.test(str);

export const getUsers = async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, username, email, role, avatar_url, updated_at FROM users ORDER BY id ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil data users', error: err.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const { id } = req.user;
    const { rows } = await pool.query('SELECT id, username, email, role, avatar_url, updated_at FROM users WHERE id=$1', [id]);
    res.json(rows[0] || null);
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil profil', error: err.message });
  }
};

export const updateMe = async (req, res) => {
  try {
    const { id } = req.user;
    const { username, email, password } = req.body;
    const sets = []; const values = []; let idx = 1;
    if (username) { sets.push(`username = $${idx++}`); values.push(username); }
    if (email) { if (!isEmail(email)) return res.status(400).json({ message: 'Format email tidak valid' }); sets.push(`email = $${idx++}`); values.push(email); }
    if (password) { if (password.length < 8) return res.status(400).json({ message: 'Password minimal 8 karakter' }); const hashed = await bcrypt.hash(password, 10); sets.push(`password = $${idx++}`); values.push(hashed); }
    if (!sets.length) return res.status(400).json({ message: 'Tidak ada field yang diubah' });
    sets.push(`updated_at = NOW()`);
    const q = `UPDATE users SET ${sets.join(', ')} WHERE id = $${idx} RETURNING id, username, email, role, avatar_url, updated_at`;
    values.push(id);
    const { rows } = await pool.query(q, values);
    res.json({ message: 'Profil diperbarui', user: rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: 'Username atau email sudah terpakai' });
    res.status(500).json({ message: 'Gagal memperbarui profil', error: err.message });
  }
};

export const deleteMe = async (req, res) => {
  try {
    const { id } = req.user;
    await pool.query('DELETE FROM users WHERE id=$1', [id]);
    res.json({ message: 'Akun dihapus' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus akun', error: err.message });
  }
};

export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Tidak ada file yang diupload' });
    const uploadStream = () => new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({ folder: 'avatars' }, (err, result) => {
        if (err) reject(err); else resolve(result);
      });
      streamifier.createReadStream(req.file.buffer).pipe(stream);
    });
    const result = await uploadStream();
    const { id } = req.user;
    await pool.query('UPDATE users SET avatar_url = $1, updated_at = NOW() WHERE id = $2', [result.secure_url, id]);
    res.json({ message: 'Avatar diupload', url: result.secure_url });
  } catch (err) {
    res.status(500).json({ message: 'Upload gagal', error: err.message });
  }
};
