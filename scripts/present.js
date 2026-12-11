function presentDashboard(data, preserveFilters = false) {
  const region = $('region');
  const branch = $('branch');
  const selectedRegion = preserveFilters ? region.value : 'SULBAGSEL';
  const selectedBranch = preserveFilters ? branch.value : '';
  totalExcludesKendala = !!data.totalExcludesKendala;
  S = data.S;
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
  fitSlide();
}
