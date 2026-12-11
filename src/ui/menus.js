// The title screen, Load and New Game screens: markup for the guides, the
// save slot tiles and the name grid. main.js wires up the flow.

import { PRESETS } from '../game/saves.js';
import { savePercent } from '../game/storage.js';
import { THEMES, getTheme } from '../themes/index.js';
import { icons } from './art.js';
import { avatarSVG } from './avatars.js';

/** The six guides on the title screen, each wearing its own adventure's colors. */
export function titleGuidesHTML() {
  return THEMES.map(
    (t, i) => `<div class="title-guide" data-theme="${t.id}" style="--i:${i}"><span class="mascot idle" data-guide="${t.id}">${t.mascot()}</span></div>`,
  ).join('');
}

/** "Mon, Dec 7"-style date for a slot tile. */
function shortDate(ms) {
  try {
    return new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

/**
 * One save slot tile.
 * mode 'load': used slots can be picked and deleted; empty ones can't be picked.
 * mode 'new': every slot can be picked; empty ones say "New".
 */
export function slotTileHTML(save, i, mode) {
  if (!save) {
    const label = mode === 'new' ? 'New' : 'Empty';
    return `<div class="slot-tile empty">
      <button type="button" class="slot-pick" data-slot="${i}" ${mode === 'load' ? 'disabled' : ''}
        aria-label="Slot ${i + 1}: ${mode === 'new' ? 'empty. Start a new game here' : 'empty'}">
        <span class="slot-num" aria-hidden="true">${i + 1}</span>
        <span class="slot-empty" aria-hidden="true">${mode === 'new' ? icons.plus : ''}<b>${label}</b></span>
      </button>
    </div>`;
  }
  const pct = savePercent(save);
  const t = getTheme(save.adventure);
  const action = mode === 'new' ? 'Replace this game' : 'Play';
  return `<div class="slot-tile used">
    <button type="button" class="slot-pick" data-slot="${i}"
      aria-label="Slot ${i + 1}: ${save.name}. ${pct}% done. Last played: ${t.name}. ${action}.">
      <span class="slot-num" aria-hidden="true">${i + 1}</span>
      <span class="slot-avatar" aria-hidden="true">${avatarSVG(save.avatar)}</span>
      <span class="slot-name" aria-hidden="true">${save.name}</span>
      <span class="slot-progress" aria-hidden="true"><span class="slot-bar"><i style="width:${pct}%"></i></span><b>${pct}%</b></span>
      <span class="slot-adv mascot" aria-hidden="true" title="${t.name}">${t.mascot()}</span>
      <span class="slot-date" aria-hidden="true">${shortDate(save.played)}</span>
    </button>
    ${mode === 'load' ? `<button type="button" class="icon-btn slot-delete" data-delete="${i}" aria-label="Delete ${save.name}">${icons.trash}</button>` : ''}
  </div>`;
}

/** The grid of preset names; names used by other saves are taken. */
export function nameGridHTML(taken) {
  return PRESETS.map((p) => {
    const isTaken = taken.has(p.id);
    return `<button type="button" class="name-tile${isTaken ? ' taken' : ''}" data-preset="${p.id}" ${isTaken ? 'disabled' : ''}
      aria-label="${p.name}${isTaken ? ': taken' : ''}">
      <span class="name-avatar" aria-hidden="true">${avatarSVG(p.id)}</span>
      <span class="name-text" aria-hidden="true">${p.name}</span>
      ${isTaken ? '<span class="name-taken" aria-hidden="true">Taken</span>' : ''}
    </button>`;
  }).join('');
}

/**
 * Arrow keys move focus between a group's enabled buttons (Tab works too).
 * @param {HTMLElement} root
 * @param {string} selector
 */
export function arrowNav(root, selector) {
  root.addEventListener('keydown', (e) => {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    const step = keys[e.key];
    if (!step) return;
    const items = /** @type {HTMLElement[]} */ ([...root.querySelectorAll(selector)]).filter(
      (b) => !(/** @type {HTMLButtonElement} */ (b).disabled) && b.offsetParent !== null,
    );
    const at = items.indexOf(/** @type {HTMLElement} */ (document.activeElement));
    if (!items.length) return;
    e.preventDefault();
    const next = at === -1 ? items[0] : items[(at + step + items.length) % items.length];
    next.focus();
  });
}
