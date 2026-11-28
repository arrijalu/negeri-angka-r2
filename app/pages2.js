/* Archipelago Figures — society, register, provinces, sources. */
(function () {
  "use strict";
  var F = window.FIG, D = window.DATA, P = window.PAGES;
  var $ = F.$, $$ = F.$$, esc = F.esc, full = F.full, fixed = F.fixed, group = F.group;
  var metric = F.metric, srcLine = F.srcLine, cell = P.cell, opener = P.opener;

  /* ============================ SOCIETY ============================ */
  function renderSociety() {
    var pov = metric("poverty_rate"), une = metric("unemployment_rate");
    var html = '<div class="wrap">' +
      opener("Section three", "Poverty down, <em>work changing</em>",
        "The poverty rate fell to 8.25 per cent in September 2025, its fourth consecutive decline. Unemployment stands at 4.68 per cent and 147.67 million people are in work.", true) +
      '<section class="section section--tight">' +
        '<div class="grid-3">' +
          cell("Poverty rate", "8.25", "% of population", "BPS, September 2025. 23.36 million people.") +
          cell("Open unemployment", "4.68", "% of labour force", "BPS SAKERNAS, February 2026.") +
          cell("Human Development Index", "75.90", "index 0–100", "BPS, 2025. Up 0.88 points from 75.02.") +
        "</div>" +
        srcLine("BPS-Statistics Indonesia: poverty release (February 2026), SAKERNAS (May 2026), HDI release (November 2025).") +
      "</section>" +
      '<section class="section">' +
        '<div class="prose">' +
          "<p class=\"lead\">Measured against the national poverty line, 8.25 per cent of Indonesians were poor in September 2025 — 23.36 million people. That is the lowest of the four observations in the register, and it continues a decline that began the previous year.</p>" +
          "<p>The labour market is holding. Of a labour force of 154.91 million, 147.67 million are employed and 4.68 per cent of the labour force is openly unemployed, a February 2026 SAKERNAS figure. Participation is 70.56 per cent. The World Bank\'s ILO-modelled unemployment estimate for 2025 is 3.24 per cent; the gap is definitional, and both are printed in the register.<a class=\"sup\" href=\"#/sources\">4</a></p>" +
          "<h3>Human development and its limits</h3>" +
          "<p>The Human Development Index reached 75.90 in 2025, up from 75.02 in 2024 — a gain of 0.88 points in a single year. Adult literacy, last measured in 2020, stands at 96.0 per cent; 72.78 per cent of Indonesians used the internet in 2024.</p>" +
          "<p>Inequality, measured by the expenditure Gini ratio, is 0.363 for September 2025. That is a moderate figure by regional standards and roughly unchanged: the poor are fewer, but the distribution around them has not shifted much.</p>" +
        "</div>" +
        '<figure class="pullquote"><span class="pullquote__fig">8.25%</span>' +
          "<blockquote><p>of Indonesians lived below the national poverty line in September 2025 — 23.36 million people, and the lowest rate in the four observations on record here.</p>" +
          "<cite>BPS-Statistics Indonesia, poverty release, February 2026</cite></blockquote></figure>" +
      "</section>" +
      '<section class="section">' +
        '<div class="chart-block">' +
          '<div class="chart-head"><div><h2 class="chart-title">Poverty rate, four observations</h2>' +
            '<p class="chart-sub">Per cent of population · hover or focus a point</p></div></div>' +
          '<div class="chart" id="povLine"></div>' +
          srcLine("BPS-Statistics Indonesia, national poverty line: September 2024, March 2025, September 2025, March 2026.") +
          '<p class="chart-note">BPS measures poverty twice a year. The rate has fallen at every observation in this window, from 8.57 per cent in September 2024 to 8.07 per cent in March 2026.</p>' +
        "</div>" +
      "</section>" +
      '<section class="section">' +
        '<div class="grid-2">' +
          cell("Labour force", "154.91", "million persons", "BPS SAKERNAS, February 2026.") +
          cell("Employed persons", "147.67", "million persons", "BPS SAKERNAS, February 2026.") +
          cell("Labour force participation", "70.56", "%", "BPS SAKERNAS, February 2026.") +
          cell("Gini ratio", "0.363", "index 0–1", "BPS, September 2025, expenditure basis.") +
          cell("Number of poor people", "23.36", "million persons", "BPS, September 2025.") +
          cell("Adult literacy rate", "96.0", "%", "World Bank WDI SE.ADT.LITR.ZS, 2020.") +
          cell("Internet users", "72.78", "% of population", "World Bank WDI IT.NET.USER.ZS (ITU data), 2024.") +
          cell("Human Development Index", "75.90", "index 0–100", "BPS, 2025.") +
        "</div>" +
        srcLine("BPS-Statistics Indonesia and World Bank WDI, as marked on each cell.") +
        '<div class="divider"><span>Next</span></div>' + P.nextPrev(P.neighbours("/society").prev, P.neighbours("/society").next) +
      "</section>" +
    "</div>";
    P.page(html);
    F.lineChart($("#povLine"), D.series.poverty.map(function (r) {
      return { label: r.period, value: r.value };
    }), { unit: "% of population", dec: 2, sub: "BPS national poverty line", label: "Line chart of the poverty rate across four BPS observations" });
  }

  /* ============================ DATA REGISTER ============================ */
  function renderData() {
    var html = '<div class="wrap">' +
      opener("Section four", "The full <em>register</em>",
        "Thirty-four indicators, each with its publisher and period. Click a column heading to sort; type to filter. Nothing here is rounded beyond what the publisher printed.", true) +
      '<section class="section section--tight">' +
        '<div id="tableHost"></div>' +
        srcLine("All values: BPS-Statistics Indonesia, World Bank WDI, as printed in the Publisher column. Compiled 25 November 2026.") +
        '<div class="footnotes"><ol>' +
          "<li>Population, growth, sex ratio, GDP, inflation, unemployment, poverty and HDI are BPS-Statistics Indonesia figures for the periods shown.</li>" +
          "<li>Age structure, urban and female shares, life expectancy, fertility, literacy, internet use and sector shares are World Bank World Development Indicators, 2020–2024.</li>" +
          "<li>Where two publishers disagree, both rows are kept; see <a href=\"#/sources\">Sources &amp; conflicts</a>.</li>" +
        "</ol></div>" +
        '<div class="divider"><span>Next</span></div>' + P.nextPrev(P.neighbours("/data").prev, P.neighbours("/data").next) +
      "</section>" +
    "</div>";
    P.page(html);
    F.buildTable($("#tableHost"));
  }

  /* ============================ PROVINCES ============================ */
  function renderProvinces() {
    var nat = metric("population_total");
    var top = D.provinces.slice().sort(function (a, b) { return b.population - a.population; });
    var biggest = top[0], smallest = top[top.length - 1];
    var html = '<div class="wrap">' +
      opener("Section five", "Thirty-eight <em>provinces</em>",
        "From Jawa Barat\'s 50.3 million to Papua Selatan\'s 542,100 — choose any province to see its population, its share of the national total and how it compares with the largest.", true) +
      '<section class="section section--tight">' +
        '<div class="grid-3">' +
          cell("Largest province", group(String(biggest.population)), "persons", biggest.name + ", BPS 2024.") +
          cell("Smallest province", group(String(smallest.population)), "persons", smallest.name + ", BPS 2024.") +
          cell("Provinces in the register", "38", "provinces", "BPS 2024 provincial population table.") +
        "</div>" +
        srcLine("BPS-Statistics Indonesia, population by province, 2024. National total 281,603,800.") +
      "</section>" +
      '<section class="section">' +
        '<div id="explorerHost"></div>' +
        '<div class="footnotes"><ol>' +
          "<li>Provincial populations are BPS 2024 projections; the national total used for the share calculation is the BPS mid-2024 figure of 281,603,800.</li>" +
          "<li>Provincial GDP shares are 2024 contributions where the register holds them; a dash means the register does not carry a figure for that province, and none has been estimated here.</li>" +
        "</ol></div>" +
        '<div class="divider"><span>Next</span></div>' + P.nextPrev(P.neighbours("/provinces").prev, P.neighbours("/provinces").next) +
      "</section>" +
    "</div>";
    P.page(html);
    F.buildExplorer($("#explorerHost"));
  }

  /* ============================ SOURCES ============================ */
  function renderSources() {
    var bps = D.metrics.filter(function (m) { return m.publisher.indexOf("BPS") === 0; });
    var wb = D.metrics.filter(function (m) { return m.publisher.indexOf("World Bank") === 0; });
    function pubBlock(title, meta, list) {
      return '<div class="pub-block"><h3>' + esc(title) + "</h3>" +
        '<p class="pub-block__meta">' + esc(meta) + "</p><ul class=\"pub-list\">" +
        list.map(function (m) {
          return '<li><span class="pk">' + esc(m.label) + "</span>" +
            '<span class="pv">' + full(m.value) + " " + esc(m.unit) + " · " + esc(m.year) + "</span></li>";
        }).join("") + "</ul></div>";
    }
    var html = '<div class="wrap">' +
      opener("Section six", "Sources, <em>and where they disagree</em>",
        "Two publishers stand behind every figure in this issue: BPS-Statistics Indonesia and the World Bank. Six topics carry two published values. Here is who backs what, how to cite it, and why the conflicts exist.", true) +
      '<section class="section section--tight">' +
        '<div class="prose prose--single">' +
          "<p class=\"lead\">This is an independent presentation. It is not a product of BPS-Statistics Indonesia, and it is not endorsed by the World Bank. Every figure is reproduced as its publisher printed it, with the period attached.</p>" +
          "<p>No value has been estimated, rounded or interpolated. Where a source gives a decimal, the decimal is kept. Derived values — the province shares of national population — are labelled as derived wherever they appear. Two indicators were deliberately left out of the register because no primary page could be opened for them; they are listed at the foot of this page as unverified rather than guessed.</p>" +
        "</div>" +
      "</section>" +
      '<section class="section">' +
        '<h2 class="chart-title" style="margin-bottom:18px">Who publishes what</h2>' +
        pubBlock("BPS-Statistics Indonesia", bps.length + " indicators · the national statistical office", bps) +
        pubBlock("World Bank — World Development Indicators", wb.length + " indicators · international series", wb) +
        srcLine("Publishers as recorded in the register. Values and periods exactly as published.") +
      "</section>" +
      '<section class="section">' +
        '<h2 class="chart-title" style="margin-bottom:6px">How to cite</h2>' +
        '<p class="chart-note" style="margin-top:0">Cite the original publisher, not this magazine. A worked example for the population figure:</p>' +
        '<div class="cite"><b>BPS-Statistics Indonesia</b> (2024). <i>Jumlah Penduduk, Laju Pertumbuhan Penduduk, Distribusi Persentase Penduduk, Kepadatan Penduduk, Rasio Jenis Kelamin Penduduk Menurut Provinsi, 2024</i>. Jakarta: Badan Pusat Statistik. Figure: 281,603,800 persons (mid-2024 projection). Accessed via the BPS statistics table, compiled 25 November 2026.</div>' +
        '<div class="cite"><b>World Bank</b> (2024). <i>World Development Indicators</i>, indicator SP.POP.TOTL. Washington, DC: World Bank. Figure: 283,487,931 persons. Accessed via api.worldbank.org, compiled 25 November 2026.</div>' +
        srcLine("Citation formats follow the publisher and indicator recorded in the register.") +
      "</section>" +
      '<section class="section">' +
        '<h2 class="chart-title" style="margin-bottom:6px">Six documented conflicts</h2>' +
        '<p class="chart-note" style="margin-top:0">In each case the BPS figure is the headline used elsewhere in this issue; the alternative is printed here rather than discarded.</p>' +
        D.conflicts.map(function (c, i) {
          return '<article class="conflict"><div class="conflict__head"><h3>' + esc(c.topic) + "</h3>" +
            '<span class="conflict__tag">Conflict ' + (i + 1) + " of " + D.conflicts.length + "</span></div>" +
            "<ul>" + c.values.map(function (v, j) {
              return "<li" + (j === 0 ? ' style="font-weight:700;color:var(--ink)"' : "") + ">" + esc(v) + "</li>";
            }).join("") + "</ul>" +
            '<p><b style="color:var(--ink-2)">Why they differ.</b> ' + esc(c.explanation) + "</p></article>";
        }).join("") +
        srcLine("Conflict register compiled 25 November 2026 from the publisher pages named in each entry.") +
      "</section>" +
      '<section class="section">' +
        '<h2 class="chart-title" style="margin-bottom:6px">Deliberately unverified</h2>' +
        '<p class="chart-note" style="margin-top:0">Two figures were left out of the register rather than approximated.</p>' +
        '<div class="grid-2" style="margin-top:14px">' +
          D.unverified.map(function (u) {
            return '<div class="cell"><p class="cell__k">' + esc(u.label) + "</p>" +
              '<p class="cell__d" style="margin-top:0">' + esc(u.reason) + "</p></div>";
          }).join("") +
        "</div>" +
        srcLine("Unverified list as compiled 25 November 2026.") +
        '<div class="divider"><span>Back</span></div>' + P.nextPrev(P.neighbours("/sources").prev, P.neighbours("/sources").next) +
      "</section>" +
    "</div>";
    P.page(html);
  }

  window.PAGES.society = renderSociety;
  window.PAGES.data = renderData;
  window.PAGES.provinces = renderProvinces;
  window.PAGES.sources = renderSources;
})();
