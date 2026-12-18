# Размещение и автономная работа (DEPLOYMENT.md)

## Статический хостинг / VPS (Nginx)

1. Соберите продакшн-версию:
   ```bash
   npm ci
   npm run build
   ```
2. Разместите содержимое `dist/` в корне веб-сервера (например, `/var/www/orbit`).
3. Пример конфигурации Nginx:
   ```nginx
   server {
     listen 443 ssl http2;
     server_name orbit.example.com;
     root /var/www/orbit;
     index index.html;

     location / {
       try_files $uri $uri/ /index.html;
     }

     location = /sw.js {
       add_header Cache-Control "no-cache";
     }

     location /assets/ {
       add_header Cache-Control "public, max-age=31536000, immutable";
     }
   }
   ```
4. Приложение работает полностью автономно после первого открытия по HTTPS (за счёт `dist/sw.js`). Все шрифты (`@fontsource-variable/onest`, `@fontsource-variable/manrope`) и иллюстрации (`public/art/`) включены локально.

## Опциональная синхронизация между устройствами

В `scripts/sync.mjs` предусмотрен лёгкий локальный скрипт синхронизации зашифрованных/сжатых снимков состояния (без сторонних облаков и трекеров). Основной перенос доступен через JSON-бэкап в разделе «Профиль → Настройки».
