/* ============================================================
   app.js — 앱 전역 상태 & 기능 (낮/밤·토스트)
   수정: 모드 전환·토스트 알림 이곳에서 관리
============================================================ */

'use strict';

/* ── 전역 상태 ── */
window.isDay = false;   // 기본값: 야간

/* ── 낮/밤 전환 ── */
function setMode(m){
  window.isDay = (m === 'day');
  document.body.classList.toggle('day-mode', window.isDay);
  document.getElementById('btn-day').classList.toggle('active',  window.isDay);
  document.getElementById('btn-night').classList.toggle('active', !window.isDay);
}

/* ── 토스트 알림 ── */
function showToast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'), 2800);
}
