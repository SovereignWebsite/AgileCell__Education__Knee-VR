// Inline line icons keep the explorer independent of remote fonts and icon services.
const paths = {
  box:'M12 2 21 7v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10',
  book:'M12 6q-4-3-10-2v15q5-1 10 2 5-3 10-2V4q-6-1-10 2v15',
  slice:'M4 8V4h4 M16 4h4v4 M4 16v4h4 M16 20h4v-4 M2 12h20 M8 9a5 5 0 0 1 8 0 M8 15a5 5 0 0 0 8 0',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14 M12 17v.1',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v6 M12 7v.2',
  vr:'M6 5h12q3 0 3.5 3l1 8q0 3-3 3h-3q-1.5 0-2.5-1.5l-1-1.6q-1-1.4-2 0l-1 1.6Q9 19 7.5 19h-3q-3 0-3-3l1-8Q3 5 6 5Z M7 11v1 M17 11v1',
  down:'m6 9 6 6 6-6', right:'m9 6 6 6-6 6', back:'m15 6-6 6 6 6',
  layers:'M12 2 2 7l10 5 10-5z M2 12l10 5 10-5 M2 17l10 5 10-5',
  restore:'M3 11a9 9 0 1 1 3 8 M3 5v6h6',
  tag:'M3 3h9l9.5 9.5-9 9L3 12z M9.5 8A1.5 1.5 0 1 0 6.5 8a1.5 1.5 0 1 0 3 0',
  explode:'M12 2 3 6l9 4 9-4z M3 18l9 4 9-4-9-4z M3 10v4 M21 10v4',
  eye:'M1.5 12Q12-4 22.5 12 12 28 1.5 12Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  off:'M3 3l18 18 M9 5q8-2 13 7l-3 4 M6 6q-3 3-4 6 6 10 15 6 M9 9q-1 7 6 6',
  plus:'M4 12h16 M12 4v16',minus:'M4 12h16',
  reset:'M5 5v6h6 M5 11a8 8 0 1 1 .4 5',
  full:'M3 9V3h6 M15 3h6v6 M3 15v6h6 M15 21h6v-6',
  exit:'M3 9h6V3 M15 3v6h6 M3 15h6v6 M15 21v-6h6',
  play:'M7 4v16l13-8z',pause:'M6 5h4v14H6z M14 5h4v14h-4z',
  drag:'M6 13V6a1.5 1.5 0 1 1 3 0v5-8a1.5 1.5 0 0 1 3 0v8-7a1.5 1.5 0 1 1 3 0v7-5a1.5 1.5 0 1 1 3 0v9q0 7-6 7H9q-3 0-5-4l-3-6q0-3 3-1l2 3',
  cursor:'m3 3 7 18 2-8 8-3z M13 13l7 7',
  mouse:'M5 8a7 7 0 0 1 14 0v8a7 7 0 0 1-14 0z M12 6v4',
  close:'M5 5l14 14 M19 5 5 19', check:'M4 12l5 5L20 6'
}
export const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${['play','pause'].includes(name)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon))
