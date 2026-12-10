/* =================================================================
   보스조슈아영어학원 홈페이지 v2 — 동작 스크립트 (순수 자바스크립트)
   ================================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------
     1) 헤더: 스크롤하면 흰 배경 + 그림자
     --------------------------------------------------------------- */
  var header = document.querySelector('.site-header');
  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------------
     2) 모바일 햄버거 메뉴 (Esc 키 · 바깥 클릭 · 메뉴 클릭 시 닫힘)
     --------------------------------------------------------------- */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  }
  toggle.addEventListener('click', function () {
    var willOpen = !nav.classList.contains('is-open');
    setMenu(willOpen);
    if (willOpen) { var first = nav.querySelector('a'); if (first) first.focus(); }
  });
  nav.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });

  /* ---------------------------------------------------------------
     3) 현재 보고 있는 섹션의 메뉴에 표시
     --------------------------------------------------------------- */
  var navLinks = nav.querySelectorAll('a[href^="#"]');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) {
      var sec = document.querySelector(a.getAttribute('href'));
      if (sec && sec.tagName === 'SECTION') spy.observe(sec);
    });
  }

  /* ---------------------------------------------------------------
     4) 스크롤 페이드업 + 숫자 카운트업
     --------------------------------------------------------------- */
  function countUp(el) {
    var to = parseInt(el.getAttribute('data-count'), 10);
    var from = parseInt(el.getAttribute('data-from') || '0', 10);
    if (reduceMotion) { el.textContent = to; return; }
    var dur = 1400, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);           // 끝에서 부드럽게 멈춤
      el.textContent = Math.round(from + (to - from) * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    // 애니메이션 시작 전에는 시작 숫자로 맞춰 둠
    if (!reduceMotion) document.querySelectorAll('.count').forEach(function (el) {
      el.textContent = el.getAttribute('data-from') || '0';
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        entry.target.querySelectorAll('.count').forEach(countUp);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------------------------------------------------------------
     5) 학부모 후기 슬라이더 (화살표 버튼 · 손가락 밀기 · 점 표시)
     --------------------------------------------------------------- */
  var track = document.querySelector('.slider-track');
  if (track) {
    var slides = track.children;
    var dotsWrap = document.querySelector('.slider-dots');
    var prevBtn = document.querySelector('.slider-btn[data-dir="-1"]');
    var nextBtn = document.querySelector('.slider-btn[data-dir="1"]');

    for (var i = 0; i < slides.length; i++) dotsWrap.appendChild(document.createElement('span'));
    var dots = dotsWrap.children;

    function slideWidth() {
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return slides[0].getBoundingClientRect().width + gap;
    }
    function update() {
      var idx = Math.round(track.scrollLeft / slideWidth());
      for (var j = 0; j < dots.length; j++) dots[j].classList.toggle('is-active', j === idx);
      var max = track.scrollWidth - track.clientWidth - 4;
      prevBtn.disabled = track.scrollLeft <= 4;
      nextBtn.disabled = track.scrollLeft >= max;
    }
    function move(dir) { track.scrollBy({ left: dir * slideWidth(), behavior: reduceMotion ? 'auto' : 'smooth' }); }

    [prevBtn, nextBtn].forEach(function (btn) {
      btn.addEventListener('click', function () { move(parseInt(btn.getAttribute('data-dir'), 10)); });
    });
    track.addEventListener('keydown', function (e) {        // 키보드 ← → 로 이동
      if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
    });
    track.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------------------------------------------------------------
     6) FAQ 아코디언 (하나를 열면 나머지는 닫힘)
     --------------------------------------------------------------- */
  var faqBtns = document.querySelectorAll('.faq-q');
  faqBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      faqBtns.forEach(function (b) {
        b.setAttribute('aria-expanded', 'false');
        b.closest('.faq-item').classList.remove('is-open');
      });
      if (open) {
        btn.setAttribute('aria-expanded', 'true');
        btn.closest('.faq-item').classList.add('is-open');
      }
    });
  });

  /* ---------------------------------------------------------------
     7) 알림 메시지 (토스트)
     --------------------------------------------------------------- */
  var toast = document.getElementById('toast');
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-show'); }, 2400);
  }

  /* ---------------------------------------------------------------
     8) 상담 신청 폼: 입력 확인 + 연락처 자동 하이픈
     ※ 실제 전송은 하지 않습니다. 아임웹/카페24 폼 또는 구글폼과 연결하세요.
     --------------------------------------------------------------- */
  var form = document.getElementById('consult-form');
  if (form) {
    var phone = document.getElementById('f-phone');
    phone.addEventListener('input', function () {
      var d = phone.value.replace(/\D/g, '').slice(0, 11);
      if (d.length > 7) phone.value = d.slice(0, 3) + '-' + d.slice(3, d.length - 4) + '-' + d.slice(-4);
      else if (d.length > 3) phone.value = d.slice(0, 3) + '-' + d.slice(3);
      else phone.value = d;
    });

    function setError(input, msg) {
      var err = document.getElementById(input.id + '-err');
      err.textContent = msg;
      if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', err.id); }
      else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
      return !msg;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('f-name');
      var grade = document.getElementById('f-grade');
      var agree = document.getElementById('f-agree');
      var ok = true;
      ok = setError(name, name.value.trim() ? '' : '학생 이름을 입력해 주세요.') && ok;
      ok = setError(grade, grade.value ? '' : '학년을 선택해 주세요.') && ok;
      ok = setError(phone, /^01\d-\d{3,4}-\d{4}$/.test(phone.value) ? '' : '연락처를 010-0000-0000 형식으로 입력해 주세요.') && ok;
      ok = setError(agree, agree.checked ? '' : '개인정보 수집 · 이용에 동의해 주세요.') && ok;

      if (!ok) {
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }
      // [연결 필요] 실제 전송 코드를 이 자리에 넣거나, 사이트 빌더의 폼 기능을 사용하세요.
      document.getElementById('form-result').textContent =
        '신청서 화면 확인용입니다. 실제 접수를 위해 폼 연결이 필요합니다. 지금은 전화(02-6952-4413) 또는 구글폼으로 신청해 주세요.';
    });
  }

  /* ---------------------------------------------------------------
     9) 카카오톡 상담 버튼 — 채널 주소를 아직 넣지 않았을 때 안내
        index.html 하단 .mobile-bar-kakao 의 href 를 채널 주소로 바꾸면 바로 연결됩니다.
     --------------------------------------------------------------- */
  var kakao = document.querySelector('.mobile-bar-kakao');
  if (kakao && kakao.getAttribute('href') === '#') {
    kakao.addEventListener('click', function (e) {
      e.preventDefault();
      showToast('카카오톡 채널 주소를 등록해 주세요 (원장님 입력 필요)');
    });
  }

  /* ---------------------------------------------------------------
     10) 주소 복사
     --------------------------------------------------------------- */
  var copyBtn = document.getElementById('copy-address');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = copyBtn.getAttribute('data-address');
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); showToast('주소를 복사했어요'); } catch (err) { showToast(text); }
        document.body.removeChild(ta);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { showToast('주소를 복사했어요'); }, fallback);
      } else { fallback(); }
    });
  }

  /* ---------------------------------------------------------------
     11) 히어로 배경 영상 — PC(1200px 이상)에서만 불러옴
         모바일 · 데이터 절약 모드 · 움직임 줄이기 설정이면 사진만 표시
     --------------------------------------------------------------- */
  var isDesktop = window.matchMedia('(min-width: 1200px)').matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  var heroVideo = document.querySelector('.hero-video');
  if (heroVideo && isDesktop && !saveData && !reduceMotion) {
    heroVideo.src = heroVideo.getAttribute('data-src');
    heroVideo.addEventListener('playing', function () { heroVideo.classList.add('is-playing'); });
    var p = heroVideo.play();
    if (p && p.catch) p.catch(function () {});
  }

  /* ---------------------------------------------------------------
     12) 수업 영상
         - PC: 화면에 보이면 자동재생(음소거·반복), 벗어나면 일시정지
         - 모바일: 썸네일만 보이다가 ▶ 버튼을 누르면 그때 불러와 재생
     --------------------------------------------------------------- */
  function loadVideo(v) { if (!v.src) { v.src = v.getAttribute('data-src'); } }
  function playVideo(card) {
    var v = card.querySelector('video');
    loadVideo(v);
    var pr = v.play();
    card.classList.add('is-playing');
    v.setAttribute('controls', '');
    if (pr && pr.catch) pr.catch(function () { card.classList.remove('is-playing'); });
  }
  var videoCards = document.querySelectorAll('.video-card');
  videoCards.forEach(function (card) {
    card.querySelector('.video-play').addEventListener('click', function () { playVideo(card); });
  });
  if (isDesktop && !saveData && !reduceMotion && 'IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target.querySelector('video');
        if (entry.isIntersecting) playVideo(entry.target);
        else if (v.src) v.pause();
      });
    }, { threshold: 0.5 });
    videoCards.forEach(function (card) { vio.observe(card); });
  }

  /* ---------------------------------------------------------------
     13) 갤러리 라이트박스 (사진 크게 보기) — ← → 키, Esc 지원
     --------------------------------------------------------------- */
  var lb = document.getElementById('lightbox');
  var items = Array.prototype.slice.call(document.querySelectorAll('.g-item'));
  if (lb && items.length && typeof lb.showModal === 'function') {
    var lbImg = document.getElementById('lb-img');
    var lbCap = document.getElementById('lb-cap');
    var current = 0, opener = null;

    function show(i) {
      current = (i + items.length) % items.length;
      var it = items[current];
      lbImg.src = it.getAttribute('data-full');
      lbImg.alt = it.querySelector('img').alt;
      lbCap.textContent = it.getAttribute('data-caption') + '  (' + (current + 1) + ' / ' + items.length + ')';
    }
    items.forEach(function (it, i) {
      it.addEventListener('click', function () { opener = it; show(i); lb.showModal(); });
    });
    lb.querySelector('.lb-close').addEventListener('click', function () { lb.close(); });
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(current - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(current + 1); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); }); // 바깥 배경 클릭 시 닫기
    lb.addEventListener('close', function () { if (opener) opener.focus(); });
  }

  /* ---------------------------------------------------------------
     14) 저작권 연도 자동 표시
     --------------------------------------------------------------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
