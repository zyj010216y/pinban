// 拼版：把词表、进度、印床和各页接起来
import { book, loadBook, loadWhy, loadRec } from './data.js'; import * as st from './store.js'; import * as snd from './snd.js'; import * as game from './game.js'; import * as pages from './pages.js'; import { isOpen, close, openWord } from './card.js'; import { loadCut } from './film.js'; import { $, page, show, go } from './ui.js'; import * as bu from './bu.js'; import { BU } from './zi.js';
const S = st.load(); snd.setOn(!S.mute); if (new URLSearchParams(location.search).has('fresh')) { st.wipe(); location.replace(location.pathname); }
try { await loadBook(); } catch (e) { document.body.classList.add('fail'); $('boot').innerHTML = '<p>词表没有取下来</p><button type="button" onclick="location.reload()">再试一次</button>'; throw e; } loadWhy(); loadCut(); loadRec().then(f => f && snd.where(f));
const P = pages.setup(); bu.setup(); page('play', (_, el, old) => { if (!game.game.G) { if (!game.resume()) return go('home', true); } if (old !== 'play') requestAnimationFrame(game.show); });
$('snd').textContent = S.mute ? '声音关' : '声音开'; $('snd').addEventListener('click', e => { e.stopPropagation(); st.S.mute = !st.S.mute; snd.setOn(!st.S.mute); st.save(); $('snd').textContent = st.S.mute ? '声音关' : '声音开'; if (!st.S.mute) { snd.unlock(); snd.sfx('tap'); } });
$('quit').addEventListener('click', e => { e.stopPropagation(); snd.sfx('tap', .3); go('home', true); });
game.setup(P.over, n => go(`proof/${n}`, true)); addEventListener('hashchange', () => { if (isOpen()) close(); });
document.body.classList.remove('boot'); if (!location.hash) { go(S.seen || S.quiz ? 'home' : 'quiz', true); } else show();
window.PB = { st, game: game.debug, g: game.game, openWord, find: w => book.find(w), bu: n => BU[n].ws.map(w => book.find(w)).filter(Boolean), get book() { return book; } };
