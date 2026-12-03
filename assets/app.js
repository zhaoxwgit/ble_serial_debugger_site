/* BLE Serial Debugger site — small progressive enhancements.
   All content remains fully readable with JavaScript disabled. */
(function () {
  'use strict';

  // Footer year
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  // Mobile navigation
  var btn = document.querySelector('.menu-btn');
  var nav = document.querySelector('.nav');
  if (btn && nav) {
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Toggle navigation');
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? '\u2715' : '\u2630';
    });
  }

  // Highlight the current page in the nav (index.html -> 首页 / Home)
  var file = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav [data-page]').forEach(function (a) {
    if (a.getAttribute('data-page') === file) {
      a.setAttribute('aria-current', 'page');
    }
  });

  // Table of contents scroll-spy
  var links = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));
  if (links.length && 'IntersectionObserver' in window) {
    var byId = {};
    links.forEach(function (a) {
      var id = decodeURIComponent(a.getAttribute('href').slice(1));
      var target = document.getElementById(id);
      if (target) byId[id] = a;
    });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('active'); });
        var a = byId[entry.target.id];
        if (a) a.classList.add('active');
      });
    }, { rootMargin: '-90px 0px -70% 0px', threshold: 0 });
    Object.keys(byId).forEach(function (id) {
      observer.observe(document.getElementById(id));
    });
  }

  // Show the real absolute URL in the store-submission bar
  document.querySelectorAll('.copy-bar .url').forEach(function (el) {
    el.textContent = location.href;
  });

  // "Copy this page URL" button — handy when filling in app store forms
  document.querySelectorAll('[data-copy-url]').forEach(function (button) {
    button.addEventListener('click', function () {
      var url = button.dataset.copyUrl === 'self'
        ? location.href
        : button.dataset.copyUrl;
      var label = button.textContent;
      var done = function () {
        button.textContent = button.dataset.done || 'Copied';
        setTimeout(function () { button.textContent = label; }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url).then(done, fallback);
      } else {
        fallback();
      }
      function fallback() {
        var input = document.createElement('textarea');
        input.value = url;
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        try { document.execCommand('copy'); done(); } catch (e) { /* noop */ }
        document.body.removeChild(input);
      }
    });
  });

  // ------------------------------------------------------------ message form
  var form = document.getElementById('message-form');
  if (form) {
    var formStatus = document.getElementById('form-status');
    var submitBtn = form.querySelector('button[type="submit"]');
    var contentField = document.getElementById('message-content');
    var counter = document.getElementById('counter');
    var sentCard = document.getElementById('message-sent');
    var againBtn = document.getElementById('message-again');

    if (contentField && counter) {
      var updateCount = function () {
        counter.textContent = String(contentField.value.length);
        var hint = counter.parentNode;
        if (contentField.value.length > 2000) {
          hint.classList.add('over');
        } else {
          hint.classList.remove('over');
        }
      };
      contentField.addEventListener('input', updateCount);
      updateCount();
    }

    var restoreButton = function () {
      if (!submitBtn) return;
      submitBtn.disabled = false;
      submitBtn.textContent = submitBtn.dataset.label || '发送';
    };

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (formStatus) {
        formStatus.className = 'form-status';
        formStatus.textContent = '';
      }
      if (submitBtn) {
        submitBtn.dataset.label = submitBtn.dataset.label || submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = submitBtn.dataset.sending || '发送中…';
      }

      fetch(form.dataset.ajax, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form)
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      }).then(function (json) {
        if (json && String(json.success) === 'false') {
          throw new Error(json.message || 'rejected');
        }
        if (sentCard) {
          form.hidden = true;
          sentCard.hidden = false;
          sentCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }).catch(function () {
        restoreButton();
        if (!formStatus) return;
        formStatus.className = 'form-status err';
        formStatus.textContent = formStatus.dataset.fail || '发送失败，请稍后重试，或直接发邮件至 ';
        var link = document.createElement('a');
        link.href = 'mailto:zhaoxwxl@sina.cn';
        link.textContent = 'zhaoxwxl@sina.cn';
        formStatus.appendChild(link);
      });
    });

    if (againBtn) {
      againBtn.addEventListener('click', function () {
        form.reset();
        if (sentCard) sentCard.hidden = true;
        form.hidden = false;
        restoreButton();
        if (contentField && counter) counter.textContent = '0';
        if (formStatus) {
          formStatus.className = 'form-status';
          formStatus.textContent = '';
        }
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }
})();
