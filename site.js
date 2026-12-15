const select = selector => document.querySelector(selector);
const menu = select('#menu');
const navigation = select('#navigation');
const language = select('#language');
const copy = select('#copy');
const video = select('video');
const strings = [...document.querySelectorAll('[data-en]')];
const labels = [...document.querySelectorAll('[data-label],[data-alt]')];
let english = false;
let copyTimer;

strings.forEach(node => node.dataset.zh = node.textContent);
labels.forEach(node => {
  node.dataset.local = node.getAttribute(node.dataset.alt ? 'alt' : 'aria-label');
});

function setMenu(open) {
  navigation.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}

menu.addEventListener('click',() => setMenu(!navigation.classList.contains('open')));
document.addEventListener('click',event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') setMenu(false);
});

function translate() {
  document.querySelectorAll('[data-resume-link]').forEach(link => {
    link.href = english ? 'resume-en.html' : 'resume.html';
  });
  document.documentElement.lang = english ? 'en' : 'zh-CN';
  language.textContent = english ? '中文' : 'EN';
  language.setAttribute('aria-label', english ? '切换到中文' : 'Switch to English');
  strings.forEach(node => node.textContent = english ? node.dataset.en : node.dataset.zh);
  labels.forEach(node => {
    const key = node.dataset.alt ? 'alt' : 'aria-label';
    const value = english ? (node.dataset.alt || node.dataset.label) : node.dataset.local;
    node.setAttribute(key,value);
  });
}
language.addEventListener('click', () => {
  english = !english;
  translate();
});

document.querySelectorAll('[data-open]').forEach(button => {
  button.addEventListener('click', () => {
    const dialog = document.getElementById(button.dataset.open);
    dialog.showModal();
    if (dialog.id === 'film') video.play().catch(() => video.focus());
  });
});
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if(event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if(event.clientX < box.left || event.clientX > box.right ||
       event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.id === 'film') video.pause();
  });
});

copy?.setAttribute('aria-live','polite');
copy?.addEventListener('click',async () => {
  const address = select('#address');
  try {
    await navigator.clipboard.writeText(address.textContent);
    copy.textContent = english ? 'Copied' : '已复制';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(address);
    const ok = document.execCommand('copy');
    copy.textContent = ok ? (english ? 'Copied' : '已复制') : (english ? 'Select and copy' : '请长按复制');
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => copy.textContent = english ? 'Copy' : '复制',2400);
});

const cvPicker = document.querySelector('#cv-picker');
if (cvPicker && typeof cvPicker.showModal === 'function') {
  document.querySelectorAll('[data-resume-link]').forEach(link => {
    link.setAttribute('aria-haspopup','dialog');
    link.setAttribute('aria-controls','cv-picker');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      cvPicker.querySelector('[data-cv-web]').href = link.href;
      cvPicker.showModal();
      if (cvPicker.open) event.preventDefault();
    });
  });
}
