/* Archipelago Figures — pages and router. */
(function () {
  "use strict";
  var F = window.FIG, D = window.DATA;
  var $ = F.$, $$ = F.$$, esc = F.esc, full = F.full, fixed = F.fixed, group = F.group;
  var metric = F.metric, srcLine = F.srcLine;

  var view = $("#view");

  function page(html) { view.innerHTML = html; window.scrollTo(0, 0); }

  function opener(no, title, dek, hero) {
    return '<header class="opener' + (hero ? " opener--hero" : "") + '">' +
      '<span class="opener__no">' + esc(no) + "</span>" +
      "<h1>" + title + "</h1>" +
      '<p class="opener__dek">' + dek + "</p>" +
      '<div class="opener__rule" aria-hidden="true"></div></header>';
  }

  function nextPrev(prev, next) {
    function item(p, cls) {
      if (!p) return "";
      return '<a class="' + cls + '" href="#' + p.route + '"><span class="np-k">' + (cls === "np-next" ? "Next" : "Previous") +
        '</span><span class="np-t">' + esc(p.label) + "</span></a>";
    }
    return '<nav class="next-prev" aria-label="Continue reading">' + item(prev, "np-prev") + item(next, "np-next") + "</nav>";
  }
  var ORDER = [
    { route: "/population", label: "Population & ageing" },
    { route: "/economy", label: "The economy" },
    { route: "/society", label: "Society & welfare" },
    { route: "/data", label: "The full register" },
    { route: "/provinces", label: "The 38 provinces" },
    { route: "/sources", label: "Sources & conflicts" }
  ];
  function neighbours(route) {
    var i = ORDER.map(function (o) { return o.route; }).indexOf(route);
    return { prev: i > 0 ? ORDER[i - 1] : null, next: i >= 0 && i < ORDER.length - 1 ? ORDER[i + 1] : null };
  }

  /* ============================ COVER ============================ */
  function renderCover() {
    var pop = metric("population_total");
    var counters = [
      { key: "population_total", dec: 0, unit: "persons" },
      { key: "gdp_growth", dec: 2, unit: "% real growth" },
      { key: "poverty_rate", dec: 2, unit: "% of population" },
      { key: "inflation_2025", dec: 2, unit: "% CPI" },
      { key: "unemployment_rate", dec: 2, unit: "% of labour force" },
      { key: "hdi", dec: 1, unit: "index 0–100" }
    ];
    var html =
      '<section class="cover wrap">' +
        '<p class="cover__eyebrow">The national record · ' + esc(pop.year) + "</p>" +
        '<h1 class="cover__head">' + full(pop.value) +
          '<span class="cover__unit">people in Indonesia · BPS mid-' + esc(pop.year) + " projection</span></h1>" +
        '<div class="figures figures--cover" aria-label="Six summary figures">' +
          counters.map(function (c) {
            var m = metric(c.key);
            return '<div class="figure">' +
              '<span class="figure__value" data-count data-target="' + m.value + '" data-dec="' + c.dec + '">' + fixed(m.value, c.dec) + "</span>" +
              '<span class="figure__unit">' + esc(c.unit) + "</span>" +
              '<span class="figure__label">' + esc(m.label) + "</span>" +
              '<span class="figure__src">' + esc(m.publisher.split(" (")[0]) + " · " + esc(m.year) + "</span>" +
            "</div>";
          }).join("") +
        "</div>" +
        srcLine("BPS-Statistics Indonesia (population, GDP growth, poverty, inflation, unemployment, HDI); World Bank WDI where noted. Years as printed beside each figure.") +
        '<div class="cover__grid">' +
          "<div>" +
            '<p class="cover__dek">Indonesia enters 2026 with a population of 281.6 million, an economy growing at 5.11 per cent and a poverty rate of 8.25 per cent. This issue sets the official figures in type, province by province, and marks the seams where two publishers disagree.</p>' +
            '<p class="cover__meta">Compiled 25 November 2026 · BPS-Statistics Indonesia · World Bank WDI</p>' +
            '<p class="cover__caption">Thirty-four indicators, thirty-eight provinces and six places where the published series disagree — reproduced exactly as BPS-Statistics Indonesia and the World Bank publish them.</p>' +
          "</div>" +
          '<div class="contents">' +
            '<p class="contents__title">What is inside</p>' +
            "<ol>" +
              '<li><a href="#/population"><span class="contents__label">Population &amp; ageing</span><span class="contents__arrow">→</span><span class="contents__note">The count and its growth.</span></a></li>' +
              '<li><a href="#/economy"><span class="contents__label">The economy</span><span class="contents__arrow">→</span><span class="contents__note">GDP, inflation, trade.</span></a></li>' +
              '<li><a href="#/society"><span class="contents__label">Society &amp; welfare</span><span class="contents__arrow">→</span><span class="contents__note">Poverty, work, health.</span></a></li>' +
              '<li><a href="#/data"><span class="contents__label">The full register</span><span class="contents__arrow">→</span><span class="contents__note">34 indicators, sortable.</span></a></li>' +
              '<li><a href="#/provinces"><span class="contents__label">The 38 provinces</span><span class="contents__arrow">→</span><span class="contents__note">Population and share.</span></a></li>' +
              '<li><a href="#/sources"><span class="contents__label">Sources &amp; conflicts</span><span class="contents__arrow">→</span><span class="contents__note">Publishers and discrepancies.</span></a></li>' +
            "</ol>" +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="wrap section">' +
        '<div class="prose">' +
          '<p class="lead">A national statistical portrait is not one number but a set of numbers that must agree with one another. Indonesia\'s do, mostly. Where they do not, this magazine prints both and says why.</p>' +
          "<p>The population total is the BPS projection built on the 2020 census, a mid-year figure for June 2024 of 281,603,800 persons. The World Bank\'s own population series for the same year is 283,487,931 — a different vintage, not a different country. Neither is wrong; they are answers to slightly different questions, and the register keeps them apart.<a class=\"sup\" href=\"#/sources\">1</a></p>" +
          "<p>Growth has settled into a narrow band. Real output rose 5.11 per cent in 2025, the fifth consecutive year above five per cent once the pandemic year is set aside. Inflation, at 2.92 per cent on the December-on-December measure, sits inside the central bank\'s target range. The poverty rate, measured twice a year, has fallen in each of the last four observations to 8.25 per cent.</p>" +
          "<h3>What the provinces carry</h3>" +
          "<p>Java remains the centre of gravity: Jawa Barat alone holds 50,345,200 people, and the island group produced 56.93 per cent of national GDP in 2025. But the fastest-growing shares of the map are elsewhere, and the province explorer lets you compare any of the 38 against the largest.</p>" +
        "</div>" +
        '<figure class="pullquote">' +
          '<span class="pullquote__fig">56.93%</span>' +
          "<blockquote><p>of Indonesia\'s GDP was produced by the provinces of Java in 2025 — a concentration of economy and people that shapes every other figure in this issue.</p>" +
          "<cite>BPS-Statistics Indonesia, GDP 2025 release</cite></blockquote>" +
        "</figure>" +
      "</section>" +

      '<section class="wrap section">' +
        '<div class="chart-block">' +
          '<div class="chart-head"><div><h2 class="chart-title">Real GDP growth, 2020–2025</h2>' +
            '<p class="chart-sub">Per cent, year on year · hover or focus a bar</p></div></div>' +
          '<div class="chart" id="coverChart"></div>' +
          srcLine("BPS-Statistics Indonesia, 2025 (2025 value); World Bank WDI NY.GDP.MKTP.KD.ZG for 2020–2024.") +
          '<p class="chart-note">The 2020 contraction of 2.07 per cent is the only negative year in the series; every year since has been above 3.7 per cent, and the last four above five.</p>' +
        "</div>" +
      "</section>" +

      '<section class="wrap section">' +
        '<div class="divider"><span>Continue</span></div>' +
        nextPrev(null, ORDER[0]) +
      "</section>";

    page(html);
    F.initCounters(view);
    F.barChart($("#coverChart"), D.series.gdp_growth.map(function (r) {
      return { label: String(r.year), value: r.value };
    }), { id: "cover", unit: "% y-o-y", dec: 2, sub: "Real GDP growth · BPS / World Bank", label: "Bar chart of real GDP growth by year, 2020 to 2025" });
  }

  /* ============================ POPULATION ============================ */
  function renderPopulation() {
    var pop = metric("population_total"), growth = metric("population_growth_rate");
    var ages = [
      { label: "Aged 0–14", value: metric("age_0_14").value, color: "var(--clay)" },
      { label: "Aged 15–64", value: metric("age_15_64").value, color: "var(--burgundy)" },
      { label: "Aged 65+", value: metric("age_65_plus").value, color: "var(--slate)" }
    ];
    var html = '<div class="wrap">' +
      opener("Section one", "A nation of <em>281.6 million</em>",
        "The count is a projection, not a census: BPS carries the 2020 census forward, and the shape it projects is ageing at the base and widening in the middle.", true) +
      '<section class="section section--tight">' +
        '<div class="grid-3">' +
          cell("Total population", full(pop.value), "persons", "BPS projection (SP2020), mid-year June 2024.") +
          cell("Annual growth", fixed(growth.value, 2), "% per year", "BPS 2020–2024 geometric growth rate.") +
          cell("Sex ratio", fixed(metric("sex_ratio").value, 1), "males / 100 females", "BPS, 2024.") +
        "</div>" +
        srcLine("BPS-Statistics Indonesia, 2024. All three figures are the published values, unrounded.") +
      "</section>" +
      '<section class="section">' +
        '<div class="prose">' +
          "<p class=\"lead\">Indonesia\'s population passed 281 million in the BPS projection for 2024, growing at 1.11 per cent a year. That is slower than the 1.5 per cent of the 1990s and faster than the World Bank\'s 0.81 per cent year-on-year estimate — a difference of reference window, explained on the sources page.</p>" +
          "<p>The projection is built on the 2020 census (SP2020) and is the figure BPS publishes in its provincial tables. Its companion series, the World Bank\'s WDI count, gives 283,487,931 for 2024. Both are printed in the register; the BPS figure is the headline because BPS is the national statistical office.<a class=\"sup\" href=\"#/sources\">1</a></p>" +
          "<h3>An ageing base</h3>" +
          "<p>Of every hundred people, roughly twenty-five are under fifteen, sixty-eight are of working age and seven are sixty-five or older. The 65-plus share of 7.29 per cent is the figure that matters for the next two decades: it is small now, but it is the fastest-growing band, and it is what turns a demographic dividend into a dependency burden.</p>" +
          "<p>Life expectancy at birth stands at 71.29 years and the total fertility rate at 2.115 births per woman — just above the replacement level of 2.1, and falling.</p>" +
        "</div>" +
        '<figure class="pullquote"><span class="pullquote__fig">68.11%</span>' +
          "<blockquote><p>of Indonesians are of working age, 15 to 64. The dividend is real, but it is a window, not a permanent condition.</p>" +
          "<cite>World Bank WDI SP.POP.1564.TO.ZS, 2024</cite></blockquote></figure>" +
      "</section>" +
      '<section class="section">' +
        '<div class="chart-pair">' +
          '<div class="chart-block">' +
            '<div class="chart-head"><div><h2 class="chart-title">Population, 2020–2025</h2>' +
              '<p class="chart-sub">Persons · World Bank WDI series</p></div></div>' +
            '<div class="chart" id="popLine"></div>' +
            srcLine("World Bank WDI SP.POP.TOTL, 2020–2025. This series differs from the BPS headline projection; see the note below.") +
            '<p class="chart-note">The WDI series is shown because it is continuous across all six years. Its 2024 value, 283,487,931, is the World Bank figure listed in the population conflict — the BPS headline for 2024 is 281,603,800.</p>' +
          "</div>" +
          '<div class="chart-block">' +
            '<div class="chart-head"><div><h2 class="chart-title">Age structure</h2>' +
              '<p class="chart-sub">Share of total population, 2024</p></div></div>' +
            '<div class="chart" id="ageDonut"></div>' +
            F.legend(ages, 2, "%") +
            srcLine("World Bank WDI SP.POP.0014.TO.ZS, SP.POP.1564.TO.ZS, SP.POP.65UP.TO.ZS, 2024.") +
          "</div>" +
        "</div>" +
      "</section>" +
      '<section class="section">' +
        '<div class="grid-2">' +
          cell("Female share of population", fixed(metric("female_share").value, 2), "%", "World Bank WDI SP.POP.TOTL.FE.ZS, 2024.") +
          cell("Urban share of population", fixed(metric("urban_share").value, 2), "%", "World Bank WDI SP.URB.TOTL.IN.ZS, 2024.") +
          cell("Life expectancy at birth", fixed(metric("life_expectancy").value, 2), "years", "World Bank WDI SP.DYN.LE00.IN, 2024.") +
          cell("Total fertility rate", fixed(metric("fertility_rate").value, 3), "births per woman", "World Bank WDI SP.DYN.TFRT.IN, 2024.") +
        "</div>" +
        srcLine("World Bank World Development Indicators, 2024. Values are reproduced to the published decimal places.") +
        '<div class="divider"><span>Next</span></div>' + nextPrev(neighbours("/population").prev, neighbours("/population").next) +
      "</section>" +
    "</div>";
    page(html);
    F.lineChart($("#popLine"), D.series.population.map(function (r) {
      return { label: String(r.year), value: r.value };
    }), { unit: "million persons", dec: 0, sub: "World Bank WDI population, mid-year", label: "Line chart of total population, 2020 to 2025" });
    F.donut($("#ageDonut"), ages, { unit: "% of total", dec: 2, center: "2024", centerLabel: "age structure", sub: "World Bank WDI age structure, 2024", label: "Donut chart of population age structure, 2024" });
  }

  function cell(k, v, unit, d) {
    return '<div class="cell"><p class="cell__k">' + esc(k) + "</p>" +
      '<p class="cell__v">' + v + "<small>" + esc(unit) + "</small></p>" +
      '<p class="cell__d">' + esc(d) + "</p></div>";
  }

  /* ============================ ECONOMY ============================ */
  function renderEconomy() {
    var gdp = metric("gdp_nominal_idr"), growth = metric("gdp_growth");
    var html = '<div class="wrap">' +
      opener("Section two", "An economy of <em>Rp23,821 trillion</em>",
        "Output grew 5.11 per cent in 2025 at current prices of Rp23,821.1 trillion. Trade stayed in surplus and inflation stayed inside target.", true) +
      '<section class="section section--tight">' +
        '<div class="grid-3">' +
          cell("GDP at current prices", "23,821.1", "trillion IDR", "BPS, 2025. Rp23,821.1 triliun.") +
          cell("Real GDP growth", "5.11", "% y-o-y", "BPS, 2025.") +
          cell("GDP per capita", "83.7", "million IDR", "BPS, 2025. Rp83,7 juta; US$5,083.4.") +
        "</div>" +
        srcLine("BPS-Statistics Indonesia, GDP 2025 press release (5 February 2026).") +
      "</section>" +
      '<section class="section">' +
        '<div class="prose">' +
          "<p class=\"lead\">Indonesia\'s economy ended 2025 at Rp23,821.1 trillion at current prices, growing 5.11 per cent in real terms. That is a hair above 2024\'s 5.03 per cent and the strongest year since 2022.</p>" +
          "<p>The structure beneath the headline is what the provinces reveal. Java produced 56.93 per cent of national GDP in 2025, and DKI Jakarta alone contributed 16.71 per cent in 2024 — a single province with a sixth of the economy. Manufacturing accounts for 18.98 per cent of GDP and agriculture 12.61 per cent, both 2024 World Bank figures.</p>" +
          "<h3>Trade</h3>" +
          "<p>Goods exports reached US$282.91 billion in 2025 and imports US$241.86 billion, leaving a surplus of US$41.05 billion. The surplus is not uniform: non-oil and gas trade ran a US$60.75 billion surplus while oil and gas ran a US$19.70 billion deficit. Manufacturing-sector exports were US$205.93 billion over January–November, up 14.00 per cent on the year.</p>" +
        "</div>" +
        '<figure class="pullquote"><span class="pullquote__fig">US$41.05bn</span>' +
          "<blockquote><p>the goods trade surplus for 2025 — built on a US$60.75 billion non-oil surplus that more than offsets a US$19.70 billion oil and gas deficit.</p>" +
          "<cite>BPS-Statistics Indonesia, exports and imports December 2025</cite></blockquote></figure>" +
      "</section>" +
      '<section class="section">' +
        '<div class="chart-block">' +
          '<div class="chart-head"><div><h2 class="chart-title">Real GDP growth, year by year</h2>' +
            '<p class="chart-sub">Per cent change on the previous year · hover or focus for the exact value</p></div></div>' +
          '<div class="chart" id="gdpBars"></div>' +
          srcLine("BPS-Statistics Indonesia (2025); World Bank WDI NY.GDP.MKTP.KD.ZG (2020–2024).") +
          '<p class="chart-note">The pandemic year is the outlier: output fell 2.07 per cent in 2020, then rebounded 3.7 per cent in 2021 and has held between 5.03 and 5.31 per cent since 2022.</p>' +
        "</div>" +
      "</section>" +
      '<section class="section">' +
        '<div class="chart-pair">' +
          '<div class="chart-block">' +
            '<div class="chart-head"><div><h2 class="chart-title">Inflation, 2020–2025</h2>' +
              '<p class="chart-sub">Annual CPI change, per cent</p></div></div>' +
            '<div class="chart" id="inflLine"></div>' +
            srcLine("World Bank WDI FP.CPI.TOTL.ZG, 2020–2025 (annual average). The BPS December-on-December figure for 2025 is 2.92 per cent — see the conflict note.") +
            '<p class="chart-note">The 2022 spike to 4.21 per cent was the post-pandemic price adjustment; by 2025 the annual average had fallen to 1.91 per cent. BPS\'s headline 2025 figure, 2.92 per cent, measures December against December and is a different statistic.</p>' +
          "</div>" +
          '<div class="chart-block">' +
            '<div class="chart-head"><div><h2 class="chart-title">Trade, 2025</h2>' +
              '<p class="chart-sub">Billion USD, goods</p></div></div>' +
            '<div class="grid-2" style="border-top:1px solid var(--rule)">' +
              cell("Exports", "282.91", "billion USD", "Jan–Dec 2025, +6.15% vs 2024.") +
              cell("Imports", "241.86", "billion USD", "Jan–Dec 2025, +2.83% vs 2024.") +
              cell("Trade balance", "41.05", "billion USD", "Non-oil/gas +60.75; oil/gas −19.70.") +
              cell("Manufacturing exports", "205.93", "billion USD", "Jan–Nov 2025, +14.00% y-o-y.") +
            "</div>" +
            srcLine("BPS-Statistics Indonesia, December 2025 trade release and January 2026 trade news.") +
          "</div>" +
        "</div>" +
        '<div class="divider"><span>Next</span></div>' + nextPrev(neighbours("/economy").prev, neighbours("/economy").next) +
      "</section>" +
    "</div>";
    page(html);
    F.barChart($("#gdpBars"), D.series.gdp_growth.map(function (r) {
      return { label: String(r.year), value: r.value };
    }), { id: "gdp", unit: "% y-o-y", dec: 2, sub: "Real GDP growth · BPS / World Bank", label: "Bar chart of real GDP growth by year, 2020 to 2025" });
    F.lineChart($("#inflLine"), D.series.inflation.map(function (r) {
      return { label: String(r.year), value: r.value };
    }), { unit: "% annual CPI", dec: 2, sub: "World Bank WDI annual average", label: "Line chart of annual CPI inflation, 2020 to 2025" });
  }

  window.PAGES = { cover: renderCover, population: renderPopulation, economy: renderEconomy, cell: cell, opener: opener, nextPrev: nextPrev, neighbours: neighbours, page: page };
})();
