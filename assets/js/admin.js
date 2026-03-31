/* ============================================================
   admin.js — 관리자 패널 로직
   수정: 카테고리·글·페이지편집 기능 이곳에서 관리
============================================================ */

'use strict';

/* ── 데이터 (localStorage) ── */
let cats  = JSON.parse(localStorage.getItem('aw_cats')  || '[]');
let posts = JSON.parse(localStorage.getItem('aw_posts') || '[]');

function saveData(){
  localStorage.setItem('aw_cats',  JSON.stringify(cats));
  localStorage.setItem('aw_posts', JSON.stringify(posts));
  updateDash();
}

/* ── 패널 열기/닫기 ── */
function openAdmin(){
  document.getElementById('admin-overlay').classList.add('open');
  updateDash(); renderCatList(); renderPostList(); updateSelects();
}
function closeAdmin(){ document.getElementById('admin-overlay').classList.remove('open'); }

/* ── 트리 탐색 ── */
function showPanel(id){
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  const el=document.getElementById(id);
  if(el) el.classList.add('active');
  else document.getElementById('p-dash').classList.add('active');
}
function toggleTree(childId, parentId){
  document.getElementById(childId).classList.toggle('open');
  document.getElementById(parentId).classList.toggle('open');
}
function setLeaf(el){
  document.querySelectorAll('.tree-leaf').forEach(l=>l.classList.remove('active'));
  el.classList.add('active');
}

/* ── 대시보드 ── */
function updateDash(){
  document.getElementById('d-cats').textContent  = cats.length;
  document.getElementById('d-posts').textContent = posts.length;
}

/* ── 카테고리 ── */
function addCat(){
  const n = document.getElementById('nc-name').value.trim();
  if(!n){ showToast('❌ 카테고리 이름을 입력하세요'); return; }
  cats.push({ name:n, desc:document.getElementById('nc-desc').value, icon:document.getElementById('nc-icon').value||'📁' });
  saveData(); updateSelects(); renderCatList();
  ['nc-name','nc-desc','nc-icon'].forEach(id=>document.getElementById(id).value='');
  showPanel('p-cat-list'); showToast('✅ 카테고리가 추가되었습니다!');
}

function renderCatList(){
  const el=document.getElementById('cat-list-el');
  if(!cats.length){ el.innerHTML='<p style="color:rgba(180,240,210,0.3);font-size:0.85rem">등록된 카테고리가 없습니다.</p>'; return; }
  el.innerHTML = cats.map((c,i)=>`
    <div class="list-item">
      <div class="list-item-main">
        <div class="list-item-title">${c.icon} ${c.name}</div>
        <div class="list-item-meta">${c.desc||'설명 없음'} · 글 ${posts.filter(p=>p.cat===c.name).length}개</div>
      </div>
      <div class="list-actions">
        <button class="act-btn act-edit" onclick="editCat(${i})">수정</button>
        <button class="act-btn act-del"  onclick="delCat(${i})">삭제</button>
      </div>
    </div>`).join('');
}

function editCat(i){
  const n=prompt('카테고리 이름:', cats[i].name);
  if(n){ cats[i].name=n.trim(); saveData(); updateSelects(); renderCatList(); showToast('✅ 수정되었습니다!'); }
}
function delCat(i){
  if(!confirm(`"${cats[i].name}" 카테고리를 삭제하시겠습니까?`)) return;
  cats.splice(i,1); saveData(); updateSelects(); renderCatList(); showToast('삭제되었습니다');
}

/* ── 셀렉트 동기화 ── */
function updateSelects(){
  const opts = '<option value="">선택하세요</option>' + cats.map(c=>`<option value="${c.name}">${c.icon} ${c.name}</option>`).join('');
  const fOpts= '<option value="">전체 카테고리</option>' + cats.map(c=>`<option value="${c.name}">${c.icon} ${c.name}</option>`).join('');
  ['np-cat','ep-cat'].forEach(id=>{ const e=document.getElementById(id); if(e) e.innerHTML=opts; });
  document.getElementById('filter-cat').innerHTML = fOpts;
  document.getElementById('ep-select').innerHTML  = '<option value="">선택하세요</option>' + posts.map((p,i)=>`<option value="${i}">[${p.cat}] ${p.title}</option>`).join('');
}

/* ── 글 ── */
function renderPostList(){
  const f  = document.getElementById('filter-cat').value;
  const fp = f ? posts.filter(p=>p.cat===f) : posts;
  const el = document.getElementById('post-list-el');
  if(!fp.length){ el.innerHTML='<p style="color:rgba(180,240,210,0.3);font-size:0.85rem">작성된 글이 없습니다.</p>'; return; }
  el.innerHTML = fp.map((p)=>`
    <div class="list-item">
      <div class="list-item-main">
        <div class="list-item-title">${p.title}</div>
        <div class="list-item-meta"><span class="badge-tag">${p.cat}</span> ${p.date}</div>
      </div>
      <div class="list-actions">
        <button class="act-btn act-edit" onclick="quickEditPost(${posts.indexOf(p)})">수정</button>
        <button class="act-btn act-del"  onclick="delPostById(${posts.indexOf(p)})">삭제</button>
      </div>
    </div>`).join('');
}

function savePost(){
  const cat=document.getElementById('np-cat').value;
  const title=document.getElementById('np-title').value.trim();
  const content=document.getElementById('np-content').value.trim();
  if(!cat||!title||!content){ showToast('❌ 필수 항목을 모두 입력하세요'); return; }
  posts.push({ cat, title, content, tags:document.getElementById('np-tags').value, date:new Date().toLocaleDateString('ko-KR') });
  saveData(); updateSelects(); renderPostList();
  ['np-title','np-content','np-tags'].forEach(id=>document.getElementById(id).value='');
  showPanel('p-post-list'); showToast('✅ 글이 저장되었습니다!');
}

function loadPostEdit(){
  const i=document.getElementById('ep-select').value;
  const f=document.getElementById('ep-form');
  if(!i||i===''){ f.style.display='none'; return; }
  const p=posts[i]; f.style.display='block';
  document.getElementById('ep-cat').value     = p.cat;
  document.getElementById('ep-title').value   = p.title;
  document.getElementById('ep-content').value = p.content;
  document.getElementById('ep-tags').value    = p.tags||'';
}

function updatePost(){
  const i=document.getElementById('ep-select').value;
  if(!i) return;
  posts[i]={ cat:document.getElementById('ep-cat').value, title:document.getElementById('ep-title').value.trim(),
    content:document.getElementById('ep-content').value.trim(), tags:document.getElementById('ep-tags').value, date:posts[i].date };
  saveData(); updateSelects(); showToast('✅ 글이 수정되었습니다!');
}

function deletePost(){
  const i=document.getElementById('ep-select').value;
  if(!i||!confirm('이 글을 삭제하시겠습니까?')) return;
  posts.splice(i,1); saveData(); updateSelects(); document.getElementById('ep-form').style.display='none'; showToast('삭제되었습니다');
}

function delPostById(i){
  if(!confirm('삭제하시겠습니까?')) return;
  posts.splice(i,1); saveData(); updateSelects(); renderPostList(); showToast('삭제되었습니다');
}

function quickEditPost(i){
  showPanel('p-post-edit'); updateSelects();
  document.getElementById('ep-select').value=i; loadPostEdit();
}

/* ── 페이지 콘텐츠 편집 ── */
function applyHero(){
  document.getElementById('hp-pill').textContent = document.getElementById('e-pill').value;
  const lines=document.getElementById('e-htitle').value.split('\n');
  const t=document.getElementById('hp-title');
  t.innerHTML = lines.length>=2 ? `${lines[0]}<br><em>${lines[1]}</em>` : lines[0];
  document.getElementById('hp-sub').innerHTML = document.getElementById('e-hsub').value.replace(/\n/g,'<br>');
  showToast('✅ 히어로 섹션 업데이트!'); closeAdmin();
}
function applySrv(){
  document.getElementById('srv-title').innerHTML = document.getElementById('e-stitle').value.split('\n').join('<br>');
  document.getElementById('srv-sub').textContent = document.getElementById('e-ssub').value;
  showToast('✅ 서비스 섹션 업데이트!'); closeAdmin();
}
function applyAbout(){
  document.getElementById('ab-title').innerHTML  = document.getElementById('e-atitle').value.split('\n').join('<br>');
  document.getElementById('ab-desc').textContent = document.getElementById('e-adesc').value;
  showToast('✅ 소개 섹션 업데이트!'); closeAdmin();
}
function applyCta(){
  document.getElementById('cta-title').textContent = document.getElementById('e-ctatitle').value;
  document.getElementById('cta-sub').textContent   = document.getElementById('e-ctasub').value;
  showToast('✅ CTA 섹션 업데이트!'); closeAdmin();
}

/* ── 초기화 ── */
updateDash();
document.getElementById('admin-overlay').addEventListener('click', e=>{
  if(e.target===document.getElementById('admin-overlay')) closeAdmin();
});
