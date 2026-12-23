import { tolk, nokkel, kl } from '../offentlig/demo/varde-tolk.js';
import assert from 'node:assert/strict';
const idag = new Date(2026, 11, 16), t = s => { const r = tolk(s, idag, 895); return [r.type[0], r.tittel, r.dag && nokkel(r.dag).slice(5), r.fra === null ? null : kl(r.fra) + '-' + kl(r.til), r.emne, r.sted]; };
for (const [s, f] of [
  ['øving IT2805 fredag 14', ['h', 'Øving', '12-18', '14:00-15:00', 'IT2805', null]],
  ['møte med veileder i morgen kl 10', ['h', 'Møte med veileder', '12-17', '10:00-11:00', null, null]],
  ['lab fre kl 10-12', ['h', 'Lab', '12-18', '10:00-12:00', null, null]],
  ['lese i 2 timer i morgen kl 10', ['h', 'Lese', '12-17', '10:00-12:00', null, null]],
  ['middag i morgen kl 18 på Lyche', ['h', 'Middag', '12-17', '18:00-19:00', null, 'Lyche']],
  ['middag på fredag kl 19', ['h', 'Middag', '12-18', '19:00-20:00', null, null]],
  ['møte på rom 3 i morgen kl 12', ['h', 'Møte', '12-17', '12:00-13:00', null, 'rom 3']],
  ['trening 17:30', ['h', 'Trening', '12-16', '17:30-18:30', null, null]],
  ['trening 08.30', ['h', 'Trening', '12-17', '08:30-09:30', null, null]],
  ['husk å ringe mamma', ['g', 'Ringe mamma', null, null, null, null]],
  ['kjøpe gave 24. des', ['g', 'Kjøpe gave', '12-24', null, null, null]],
  ['onsdag 10 frokost', ['h', 'Frokost', '12-23', '10:00-11:00', null, null]],
  ['tannlege 5.1 kl 9', ['h', 'Tannlege', '01-05', '09:00-10:00', null, null]],
  ['tdt4120 torsdag 12-14', ['h', 'Forelesning', '12-17', '12:00-14:00', 'TDT4120', null]],
  ['oppgave 3', ['g', 'Oppgave 3', null, null, null, null]],
  ['mandagsmøte tir 9', ['h', 'Mandagsmøte', '12-22', '09:00-10:00', null, null]],
  ['', ['g', '', null, null, null, null]],
]) try { assert.deepEqual(t(s), f); console.log('ok  ', s); } catch { console.log('FEIL', s, JSON.stringify(t(s))); }
