# User Management API (Basic - Sesuai Tugas)

Fitur sesuai tugas: Autentikasi (Register/Login JWT), CRUD user (protected), upload avatar ke Cloudinary, CORS & Helmet, PostgreSQL.

## Instalasi
```bash
npm install
cp .env.example .env
# Isi DATABASE_URL, JWT_SECRET, dan kredensial Cloudinary (opsional)
```

## Database
```bash
psql -U postgres -h localhost -c "CREATE DATABASE user_management_api;"
psql -U postgres -h localhost -d user_management_api -f schema.sql
```

## Menjalankan
```bash
npm start
```

## Endpoint
- POST /api/auth/register
- POST /api/auth/login
- GET  /api/users
- GET  /api/users/me
- PUT  /api/users/me       (menyimpan updated_at)
- DELETE /api/users/me
- POST /api/users/avatar   (upload ke Cloudinary)

## Upload ke GitHub (akun: Febrianando)
```bash
git init
git add .
git commit -m "feat: tugas backend - versi basic"
git branch -M main
git remote add origin https://github.com/Febrianando/user_management_api.git
git push -u origin main
```
