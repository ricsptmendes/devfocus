'use strict';

// Storage is optional: the app remains usable when the browser blocks it.
const storage = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch { /* Continue in memory. */ }
  }
};

const $ = (id) => document.getElementById(id);
const modes = {
  focus: { seconds: 25 * 60, label: 'TEMPO DE FOCO', message: '25 minutos para uma tarefa de cada vez.' },
  short: { seconds: 5 * 60, label: 'PAUSA CURTA', message: 'Descansa durante 5 minutos.' },
  long: { seconds: 15 * 60, label: 'PAUSA LONGA', message: 'Aproveita os teus 15 minutos de descanso.' }
};
let mode = 'focus';
let remaining = modes[mode].seconds * 1000;
let deadline = null;
let interval = null;
let tasks = storage.get('devfocus.tasks', []);
if (!Array.isArray(tasks)) tasks = [];
tasks = tasks.filter(task => task && typeof task.id === 'string' && typeof task.text === 'string' && typeof task.done === 'boolean');
let daily = storage.get('devfocus.daily', {});
if (!daily || typeof daily !== 'object' || Array.isArray(daily)) daily = {};

function dateKey() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
function currentStats() {
  return daily[dateKey()] || { sessions: 0, minutes: 0 };
}
function renderStats() {
  const stats = currentStats();
  $('sessions').textContent = stats.sessions;
  $('minutes').firstChild.nodeValue = `${stats.minutes}`;
  $('done-count').textContent = tasks.filter(task => task.done).length;
}
function renderTimer() {
  const seconds = Math.ceil(remaining / 1000);
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  $('time').textContent = `${mins}:${secs}`;
  const progress = 1 - remaining / (modes[mode].seconds * 1000);
  $('clock').style.setProperty('--progress', `${Math.max(0, Math.min(1, progress)) * 360}deg`);
  $('mode-label').textContent = modes[mode].label;
  $('start').textContent = deadline !== null ? 'Pausar' : remaining === 0 ? 'Recomeçar' : remaining < modes[mode].seconds * 1000 ? 'Continuar' : 'Iniciar';
}
function stopClock() {
  clearInterval(interval);
  interval = null;
  deadline = null;
}
function finish() {
  stopClock();
  remaining = 0;
  if (mode === 'focus') {
    const stats = currentStats();
    daily[dateKey()] = { sessions: stats.sessions + 1, minutes: stats.minutes + modes.focus.seconds / 60 };
    storage.set('devfocus.daily', daily);
    renderStats();
  }
  $('timer-status').textContent = 'Concluído';
  $('timer-message').textContent = mode === 'focus' ? 'Sessão concluída! É hora de uma pausa.' : 'Pausa concluída! Pronto para voltar ao foco?';
  renderTimer();
}
function tick() {
  if (deadline === null) return;
  remaining = Math.max(0, deadline - Date.now());
  if (remaining === 0) finish();
  else renderTimer();
}
function toggleTimer() {
  if (deadline !== null) {
    tick();
    if (deadline === null) return;
    stopClock();
    $('timer-status').textContent = 'Em pausa';
    $('timer-message').textContent = 'Temporizador em pausa.';
  } else {
    if (remaining === 0) remaining = modes[mode].seconds * 1000;
    deadline = Date.now() + remaining;
    interval = setInterval(tick, 200);
    $('timer-status').textContent = 'A decorrer';
    $('timer-message').textContent = modes[mode].message;
  }
  renderTimer();
}
function resetTimer() {
  stopClock();
  remaining = modes[mode].seconds * 1000;
  $('timer-status').textContent = 'Pronto';
  $('timer-message').textContent = modes[mode].message;
  renderTimer();
}
function selectMode(next) {
  if (!Object.hasOwn(modes, next) || next === mode) return;
  mode = next;
  document.querySelectorAll('.mode').forEach(button => {
    const selected = button.dataset.mode === mode;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  resetTimer();
}
function persistTasks() {
  storage.set('devfocus.tasks', tasks);
}
function renderTaskSummary() {
  const done = tasks.filter(task => task.done).length;
  $('task-count').textContent = `${done} / ${tasks.length}`;
  $('task-progress-bar').style.width = `${tasks.length ? 100 * done / tasks.length : 0}%`;
  $('empty').hidden = tasks.length > 0;
  $('clear-done').hidden = done === 0;
  renderStats();
}
function renderTasks() {
  $('task-list').replaceChildren();
  for (const task of tasks) {
    const li = document.createElement('li');
    li.className = `task${task.done ? ' completed' : ''}`;
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    const text = document.createElement('span');
    text.textContent = task.text;
    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      li.classList.toggle('completed', task.done);
      persistTasks();
      renderTaskSummary();
      $('task-message').textContent = task.done ? 'Tarefa concluída.' : 'Tarefa reaberta.';
    });
    label.append(checkbox, text);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'delete';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Remover tarefa: ${task.text}`);
    remove.addEventListener('click', () => {
      tasks = tasks.filter(item => item.id !== task.id);
      persistTasks();
      renderTasks();
      $('task-input').focus();
      $('task-message').textContent = 'Tarefa removida.';
    });
    li.append(label, remove);
    $('task-list').append(li);
  }
  renderTaskSummary();
}
$('task-form').addEventListener('submit', event => {
  event.preventDefault();
  const input = $('task-input');
  const text = input.value.trim();
  if (!text) return;
  tasks.push({ id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`, text, done: false });
  persistTasks();
  input.value = '';
  renderTasks();
  input.focus();
  $('task-message').textContent = 'Tarefa adicionada.';
});
$('clear-done').addEventListener('click', () => {
  tasks = tasks.filter(task => !task.done);
  persistTasks();
  renderTasks();
  $('task-input').focus();
  $('task-message').textContent = 'Tarefas concluídas removidas.';
});
$('start').addEventListener('click', toggleTimer);
$('reset').addEventListener('click', resetTimer);
document.querySelectorAll('.mode').forEach(button => button.addEventListener('click', () => selectMode(button.dataset.mode)));
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); renderStats(); } });
setInterval(renderStats, 60000);
renderTimer();
renderTasks();
