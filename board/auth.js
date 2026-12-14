// Where the Worker lives: same origin when served by the Worker, the Worker's address when served from srijitmath.com/board
window.API = location.hostname.endsWith('workers.dev') ? '' : 'https://srijitmath-board.srijitmath.workers.dev';
window.apiFetch = (path, o = {}) => { const t = localStorage.getItem('sb'); o.headers = Object.assign({}, o.headers, t ? { Authorization: 'Bearer ' + t } : {}); return fetch(window.API + path, o); };
