#!/usr/bin/env bash
# Unduh semua aset dari Figma ke folder assets/ (URL sementara, berlaku 7 hari sejak dibuat)
set -e
cd "$(dirname "$0")"; mkdir -p assets
B="https://www.figma.com/api/mcp/asset/a17fab5d-0822-413c-8d93-d7c4b9cc75c5"
get(){ curl -fL --retry 2 -o "assets/$2" "$B/$1" && echo "ok  $2"; }
get c5c53.svg iconamoon-profile.svg
get d8129.svg bell-outline.svg
get 226a7.svg score-sheets.svg
get a3fd0.svg camera.svg
get 3406b.svg bullhorn.svg
get 0bcc6.svg palette.svg
get 6bfee.svg star.svg
get a47ab.svg subway-mark.svg
get 5abed.svg tiktok.svg
get ce335.svg instagram.svg
get d3316.png image-4.png
get 5efc5.png image-5.png
get e097f.png image-6.png
get 110e3.png image-7.png
get 9cce8.png ellipse-3.png
get 6dc37.png rectangle-26.png
get d4601.png ellipse-4.png
get 6d5a7.png rectangle-27.png
get 7850b.png ellipse-5.png
get 9a06c.png rectangle-28.png
get dea4a.png ellipse-6.png
get 7db17.png rectangle-29.png
get b6187.png ellipse-7.png
get 3fed0.png rectangle-30.png
get 3e1f5.png ellipse-8.png
get b8f8b.png rectangle-31.png
get 5f739.png ellipse-9.png
get 87de8.png rectangle-32.png
get 31db6.png iklan-1.png
get c9653.png iklan-2.png
get b2ccc.png iklan-3.png
get 65d70.png image-8.png
get 36040.png search.png
get 3f145.png logo-website.png
get f78c9.svg code.svg
get 7fa2e.svg pen.svg
get 9b47e.svg bell.svg
get b3cc5.svg ellipse-2.svg