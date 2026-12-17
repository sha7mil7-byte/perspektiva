/* Калькулятор: чистые функции, без обращения к странице. Возвращает строки сметы и итог. */
window.CALC = (function () {
  const P = SITE.price, N = SITE.norm;
  const up = Math.ceil;
  const ru = (v) => String(v).replace('.', ',');
  const row = (name, qty, unit, price) => ({ name, qty, unit, price, sum: qty * price });
  const r1 = (v) => Math.round(v * 10) / 10;

  function roof(o) {
    const S = o.len * o.wid, per = 2 * (o.len + o.wid), full = S + per * o.parapet;
    const rows = [], notes = [], layers = [['Плита', 26, 'concrete']];
    if (o.film) { rows.push(row('Пароизоляция, плёнка Технониколь', r1(S * N.film), 'м²', P.film)); layers.push(['Пароизоляция', 4, 'film']); }
    const pvc = o.cover.startsWith('pvc'), t = +o.thick;
    if (o.ins === 'xps') {
      const pr = { 50: P.xps50, 100: P.xps100, 150: P.xps50 + P.xps100 }[t];
      rows.push(row(`Пеноплэкс Основа, ${t} мм`, r1(S * N.board), 'м²', pr));
      layers.push(['Пеноплэкс ' + t + ' мм', t / 4 + 4, 'xps']);
      if (pvc) { rows.push(row('Контролит НГ, разделительный слой', r1(S * N.film), 'м²', P.control)); layers.push(['Контролит', 4, 'fleece']); }
      else notes.push('По пеноплэксу под наплавляемую кровлю нужна стяжка, её добавит инженер.');
    }
    if (o.ins === 'wool') {
      rows.push(row(`ROCKWOOL Руф Баттс Н Оптима, ${t} мм`, r1(S * t / 1000 * N.board), 'м³', P.roofWoolM3));
      layers.push(['Каменная вата ' + t + ' мм', t / 4 + 4, 'wool']);
    }
    if (pvc) {
      const [n, pr] = { pvcClassic: ['Plastfoil Classic', P.pvcClassic], pvcPolar: ['Plastfoil Polar', P.pvcPolar], pvcArt: ['Plastfoil Art', P.pvcArt] }[o.cover];
      rows.push(row('ПВХ-мембрана ' + n + ' 1,5 мм', r1(full * N.overlapPvc), 'м²', pr));
      if (o.ins !== 'none') {
        const q = up(full * N.fixRoof);
        rows.push(row('Телескопический крепёж Fachmann', q, 'шт', { 50: P.tele50, 100: P.tele100, 150: P.tele150 }[t]));
        rows.push(row('Кровельный саморез Fachmann', q, 'шт', P.screw));
      }
      layers.push(['ПВХ-мембрана', 5, 'pvc']);
    } else {
      const te = o.cover === 'tehno', nm = te ? 'Техноэласт' : 'Унифлекс';
      rows.push(row('Праймер Технониколь №01, 20 л', up(full * N.primerL / N.primerBucketL), 'ведро', P.primer));
      rows.push(row(nm + ' ЭПП, нижний слой', r1(full * N.overlapBit), 'м²', te ? P.tehnoEPP : P.uniEPP));
      rows.push(row(nm + ' ЭКП, верхний слой', r1(full * N.overlapBit), 'м²', te ? P.tehnoEKP : P.uniEKP));
      layers.push([nm + ', 2 слоя', 8, 'bitumen']);
    }
    if (o.drains > 0) rows.push(row('Кровельная воронка Fachmann', o.drains, 'шт', P.drain));
    return done('Плоская кровля', S, rows, notes, layers, SITE.labor.roof,
      `${ru(o.len)} × ${ru(o.wid)} м, парапет ${ru(o.parapet)} м`);
  }

  function facade(o) {
    const S = Math.max(1, o.walls - o.open), rows = [], notes = [], t = +o.thick;
    const layers = [['Стена', 26, 'block']];
    if (o.ins === 'wool') { rows.push(row(`ROCKWOOL Фасад Баттс Оптима, ${t} мм`, r1(S * t / 1000 * N.board), 'м³', P.fasWoolM3)); layers.push(['Каменная вата ' + t + ' мм', t / 4 + 4, 'wool']); }
    else { rows.push(row('Пеноплэкс Фасад, 50 мм', r1(S * N.board), 'м²', P.xpsFas50)); layers.push(['Пеноплэкс 50 мм', 16, 'xps']); }
    const thick = o.ins === 'wool' && t === 100;
    rows.push(row(thick ? 'Дюбель фасадный 10×140' : 'Дюбель фасадный 10×100', up(S * N.fixFacade), 'шт', thick ? P.dowel140 : P.dowel100));
    if (o.mesh) { rows.push(row('Сетка стеклотканевая GAVIAL 160, 50 м', up(S * N.meshOverlap / N.meshRoll), 'рулон', P.mesh)); layers.push(['Сетка', 4, 'fleece']); }
    notes.push('Клей и штукатурку подберёт менеджер под выбранную систему фасада.');
    return done('Утепление фасада', S, rows, notes, layers, SITE.labor.facade, `стены ${o.walls} м², проёмы ${o.open} м²`);
  }

  function base(o) {
    const S = o.per * o.depth, rows = [], layers = [['Фундамент', 26, 'concrete']];
    rows.push(row('Праймер Технониколь №01, 20 л', up(S * N.primerL / N.primerBucketL), 'ведро', P.primer));
    if (o.hydro === 'mastic') { rows.push(row('Мастика Технониколь №24, 20 кг', up(S * N.masticKg / N.masticBucketKg), 'ведро', P.mastic)); layers.push(['Мастика', 5, 'bitumen']); }
    else {
      const te = o.hydro === 'tehno', nm = te ? 'Техноэласт' : 'Унифлекс';
      rows.push(row(nm + ' ЭПП, 2 слоя', r1(S * 2 * N.overlapBit), 'м²', te ? P.tehnoEPP : P.uniEPP)); layers.push([nm + ', 2 слоя', 8, 'bitumen']);
    }
    if (o.ins !== 'none') { rows.push(row(`Пеноплэкс Гео, ${o.ins} мм`, r1(S * N.board), 'м²', P['geo' + o.ins])); layers.push(['Пеноплэкс ' + o.ins + ' мм', o.ins / 4 + 4, 'xps']); }
    if (o.stud !== 'none') { const g = o.stud === 'geo'; rows.push(row(g ? 'Мембрана Изостуд Гео' : 'Мембрана Изостуд 400', r1(S * N.film), 'м²', g ? P.studGeo : P.stud)); layers.push(['Изостуд', 6, 'stud']); }
    return done('Защита фундамента', S, rows, [], layers, SITE.labor.base, `периметр ${o.per} м, глубина ${ru(o.depth)} м`);
  }

  function done(title, area, rows, notes, layers, labor, size) {
    const mat = rows.reduce((a, r) => a + r.sum, 0);
    const work = labor ? labor * area : 0;
    return { title, area: r1(area), rows, notes, layers, size, mat, work, total: mat + work, perM2: mat / area };
  }
  return { roof, facade, base };
})();
