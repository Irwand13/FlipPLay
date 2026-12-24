@echo off
cd /d %~dp0
"C:\laragon\bin\php\php-8.2.34-nts-Win32-vs16-x64\php.exe" artisan serve --host=127.0.0.1 --port=8000
