const Roadmap = (() => {
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
  const monthOf = value => {
    const prefix = value.slice(0, 3).toUpperCase();
    const i = months.indexOf(prefix);
    return i >= 0 ? i : ({ MAY: 4, AUG: 7, OCT: 9, DEC: 11 }[prefix] ?? -1);
  };

  function reportDate(period) {
    const m = String(period).match(/\b(\d{1,2})\s+([a-z]+)\s+(20\d{2})\b/i);
    if (!m) return null;
    const [, day, month, year] = m;
    const date = new Date(Date.UTC(+year, monthOf(month), +day));
    return date.getUTCMonth() === monthOf(month) && date.getUTCDate() === +day ? date : null;
  }

  function target(value, report) {
    const m = String(value).trim().match(/^W([1-5])\s*[- ]?\s*([a-z]+)(?:[ /-]+(\d{2}|\d{4}))?$/i);
    if (!m || monthOf(m[2]) < 0) return null;
    const week = +m[1], month = monthOf(m[2]);
    let year = m[3] ? +m[3] + (m[3].length === 2 ? 2000 : 0) : report?.getUTCFullYear();
    if (!m[3] && report) {
      const offset = month - report.getUTCMonth();
      if (offset < -6) year++;
      if (offset > 6) year--;
    }
    if (!year) return { key: `W${week} ${months[month]}`, label: `W${week} ${months[month]}`, order: month * 5 + week, overdue: false };
    const endDay = week >= 4 ? new Date(Date.UTC(year, month + 1, 0)).getUTCDate() : week * 7;
    const end = Date.UTC(year, month, endDay);
    const label = `W${week} ${months[month]}${report && year === report.getUTCFullYear() ? '' : ' ' + String(year).slice(-2)}`;
    return { key: `${year}-${month}-${week}`, label, order: end, overdue: !!report && end < +report };
  }

  function status(raw, plan) {
    return raw === 'NOK' && plan?.overdue ? 'RESCHEDULE' : raw;
  }

  function build(rows, rawStatus, getPlan) {
    const groups = new Map();
    for (const row of rows) {
      const raw = rawStatus(row), plan = getPlan(row);
      const group = plan || (raw === 'DONE'
        ? { key: 'done-without-week', label: 'DONE NON WEEK', order: Infinity }
        : { key: 'no-plan', label: 'NO PLAN', order: Infinity });
      if (!groups.has(group.key)) groups.set(group.key, { ...group, rows: new Set(), counts: new Map() });
      const item = groups.get(group.key);
      const displayed = status(raw, plan);
      item.rows.add(row);
      item.counts.set(displayed, (item.counts.get(displayed) || 0) + 1);
    }
    return [...groups.values()].sort((a, b) => a.order - b.order || a.label.localeCompare(b.label));
  }
  return { reportDate, target, status, build };
})();

if (typeof module !== 'undefined') module.exports = Roadmap;
