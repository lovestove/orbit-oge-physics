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

## Опциональный личный сервер: полный путь от файлов до интерфейса

Статический сайт и локальные занятия не требуют сервера синхронизации. Действия ниже — руководство для владельца VPS, не автоматическое развёртывание. Для одного профиля нужен отдельный токен и один файл; объединения нескольких копий нет.

1. На собственном сервере с Node.js скопируйте `scripts/sync.mjs` в `/opt/orbit/sync.mjs`, принадлежащий администратору и не изменяемый служебным пользователем. Один раз в приватном терминале выполните `node /opt/orbit/sync.mjs --generate`. Первый 64-символьный ключ хранится только у ученицы; он вводится на обоих устройствах. На сервере сохраните лишь выданную строку ORBIT_TOKEN в `/etc/orbit-sync.env` (права 600), а также `ORBIT_FILE=/var/lib/orbit-sync/profile.bin` и `PORT=8787`. Не включайте ключ или токен в сайт, Git, логи или URL.
2. Минимальный systemd-модуль `/etc/systemd/system/orbit-sync.service`:

```ini
[Unit]
Description=Private ORBIT snapshot store
After=network.target
[Service]
DynamicUser=yes
StateDirectory=orbit-sync
EnvironmentFile=/etc/orbit-sync.env
ExecStart=/usr/bin/node /opt/orbit/sync.mjs
Restart=on-failure
PrivateTmp=yes
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
[Install]
WantedBy=multi-user.target
```

   Подставьте путь к Node из `command -v node`, затем `systemctl daemon-reload`, `systemctl enable --now orbit-sync`. Процесс слушает только 127.0.0.1; порт не открывают в Интернет.
3. В существующий HTTPS-блок Nginx **того же домена**, где открывается приложение, добавьте:

```nginx
location = /api/orbit {
    client_max_body_size 16m;
    proxy_pass http://127.0.0.1:8787;
    proxy_set_header Authorization $http_authorization;
    proxy_buffering off;
    access_log off;
}
```

   Проверьте `nginx -t`, затем перезагрузите конфигурацию. Настройте действующий TLS-сертификат: пример статического server-блока выше сам по себе его не выдаёт. GitHub Pages не предоставляет этот API. Статическая версия по-прежнему работает без синхронизации.
4. Сначала скачайте локальную JSON-копию. На первом устройстве выберите **Настройки → Синхронизация со своим сервером → Отправить копию**, на втором — **Получить копию**, введя тот же ключ. Первое чтение до отправки не находит снимок — это нормально. Сервер видит шифротекст, время запроса и размер, не расшифровывает содержимое. Обновление заменяет файл целиком; одновременная работа на двух устройствах не объединяется. Локальный код экрана в перенос не входит. Для проверки используйте пустой тестовый профиль, не реальный прогресс ученицы.
