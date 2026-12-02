# 1. Pakai image Node.js versi ringan (alpine) sebagai dasar
FROM node:22-alpine

# 2. Tentukan folder kerja di dalam container
WORKDIR /app

# 3. Salin file daftar dependency dulu, supaya hasil npm install bisa di-cache
COPY package.json package-lock.json ./

# 4. Install dependency (tanpa devDependencies)
RUN npm ci --omit=dev

# 5. Salin source code aplikasi
COPY src ./src

# 6. Atur environment & port yang dibuka
ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

# 7. Jalankan sebagai user non-root (lebih aman)
USER node

# 8. Perintah saat container dijalankan
CMD ["node", "src/server.js"]
