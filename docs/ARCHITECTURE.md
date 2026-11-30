# KRD HANDY PWA — ARCHITECTURE

UX-first мобильная PWA / Telegram Mini App concept (PWA #3). DEMO на тестовых данных. Production Mini App и база не изменены.

## AUDIT (факты)
- Production Mini App: `~/krdhandy_bot/krdhandy_bot/miniapp/`, API `miniapp_api.py`, публичный tunnel на `:8766`. Его файлы сверены sha256 и не тронуты.
- В базе KRD HANDY все записи помечены `data_origin='test'`; реальных пользователей 0. Значит в PWA честно написано DEMO / TEST, а не «реальные сделки».
- Бизнес-правило проекта: публикация бесплатна, 10% только после «Беру заказ», деньги не движутся автоматически. В демо это отражено в CTA-подписи и в wizard-сообщении.
- Windows: Bot API недоступен, поэтому авторизация Telegram в демо вообще не реализована на клиенте.

## ARCHITECTURE
```
src/ → scripts/build.py → docs/ (GitHub Pages source) → браузер / Telegram WebApp
       manifest + service worker (own origin only)
```
- `index.html` — device shell: topbar, 4 таба, status strip, 4 панели, CTA, wizard sheet, toast.
- `app.js` — рендер тестовых заказов/сделок, переключение вкладок, 3-шаговый wizard отклика, read-only сделка, Telegram WebApp detection (`tg.ready()`, `tg.expand()`) только если объект уже внедрён клиентом.
- `sw.js` — cache-first, same-origin GET, fallback на index.html.
- Нет вызовов к KRD API, нет токенов, нет реквизитов, нет frontend admin.

## IMPLEMENT / TEST / FIX / BUILD / VERIFY
- TEST: 9/9 unittest OK (структура, manifest, a11y, reduced-motion, SW, secret scan, external URLs, node --check, build meta).
- FIX (реальный, по результату QA): на первом проходе кнопка «Открыть сделку» на вкладке «Сделки» открывала wizard отклика — логическая ошибка. Добавлен отдельный read-only сценарий `openDeal()`, CTA-подпись стала контекстной, кнопка подтверждения в режиме сделки теперь пишет «СДАЧА ОТМЕЧЕНА В ДЕМО · BACKEND НЕ ИЗМЕНЁН». Повторный interaction-QA: `deals:true, sheet:true, step2:true, step3:true, toast:true` и отдельно проверен сделочный путь.
- BUILD: `python3 scripts/build.py` → `BUILD_OK`, version.json с sha256.
- VERIFY: CDP 390/430/1024/1280/1440 — без горизонтального overflow, тап-таргеты ≥44px, zero exceptions/console errors/failed requests; QA-PNG в `qa/`.

## AUTH MODEL (жёстко)
Только server-side Telegram verification через HMAC `WebAppData` в реальном Mini App. В этой PWA авторизации нет — она демонстрационная и не принимает решение о доступе. Admin может существовать только как server-verified numeric Telegram ID в `ADMIN_ALLOWLIST`; в frontend/admin-флагов и секретов нет.

## REMAINING
При внедрении в production: заменить локальные массивы на `/api/state`, сохранить wizard полноэкранным с Telegram BackButton, не добавлять client-side платежи.
