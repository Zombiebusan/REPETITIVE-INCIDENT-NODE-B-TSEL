function presentDashboard(data, preserveFilters = false) {
  const region = $('region');
  const branch = $('branch');
  const selectedRegion = preserveFilters ? region.value : 'SULBAGSEL';
  const selectedBranch = preserveFilters ? branch.value : '';
  // V14 displays Kendala with OGP; the API retains the original categories.
  S = data.S.map(([area, regionName, branchName, done, ogp, nok, total, kendala = 0]) =>
    [area, regionName, branchName, done, ogp + kendala, nok, total]);
  D = data.D;
  opt(region, [...new Set(S.map(row => row[1]))].sort(), 'Semua Region', selectedRegion);
  if (region.selectedIndex < 0) region.value = '';
  branches(selectedBranch);
  if (branch.selectedIndex < 0) branch.value = '';
  $('report-period').textContent = data.period;
  $('fixed-report-period').textContent = data.period;
  $('sync-warnings').hidden = !data.warnings.length;
  $('sync-warning-list').replaceChildren(...data.warnings.map(text => {
    const li = document.createElement('li');
    li.textContent = text;
    return li;
  }));
  render();
  document.body.removeAttribute('data-loading');
}
