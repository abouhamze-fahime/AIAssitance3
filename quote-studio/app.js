"use strict";

const RATE = 30;

// Country and territory currencies from Foundation locale data.
const COUNTRY_DATA = `AD:EUR AE:AED AF:AFN AG:XCD AI:XCD AL:ALL AM:AMD AO:AOA AQ:XXX AR:ARS
AS:USD AT:EUR AU:AUD AW:AWG AX:EUR AZ:AZN BA:BAM BB:BBD BD:BDT BE:EUR
BF:XOF BG:EUR BH:BHD BI:BIF BJ:XOF BL:EUR BM:BMD BN:BND BO:BOB BQ:USD
BR:BRL BS:BSD BT:BTN BV:NOK BW:BWP BY:BYN BZ:BZD CA:CAD CC:AUD CD:CDF
CF:XAF CG:XAF CH:CHF CI:XOF CK:NZD CL:CLP CM:XAF CN:CNY CO:COP CR:CRC
CU:CUP CV:CVE CW:XCG CX:AUD CY:EUR CZ:CZK DE:EUR DJ:DJF DK:DKK DM:XCD
DO:DOP DZ:DZD EC:USD EE:EUR EG:EGP EH:MAD ER:ERN ES:EUR ET:ETB FI:EUR
FJ:FJD FK:FKP FM:USD FO:DKK FR:EUR GA:XAF GB:GBP GD:XCD GE:GEL GF:EUR
GG:GBP GH:GHS GI:GIP GL:DKK GM:GMD GN:GNF GP:EUR GQ:XAF GR:EUR GS:GBP
GT:GTQ GU:USD GW:XOF GY:GYD HK:HKD HM:AUD HN:HNL HR:EUR HT:HTG HU:HUF
ID:IDR IE:EUR IL:ILS IM:GBP IN:INR IO:USD IQ:IQD IR:IRR IS:ISK IT:EUR
JE:GBP JM:JMD JO:JOD JP:JPY KE:KES KG:KGS KH:KHR KI:AUD KM:KMF KN:XCD
KP:KPW KR:KRW KW:KWD KY:KYD KZ:KZT LA:LAK LB:LBP LC:XCD LI:CHF LK:LKR
LR:LRD LS:LSL LT:EUR LU:EUR LV:EUR LY:LYD MA:MAD MC:EUR MD:MDL ME:EUR
MF:EUR MG:MGA MH:USD MK:MKD ML:XOF MM:MMK MN:MNT MO:MOP MP:USD MQ:EUR
MR:MRU MS:XCD MT:EUR MU:MUR MV:MVR MW:MWK MX:MXN MY:MYR MZ:MZN NA:NAD
NC:XPF NE:XOF NF:AUD NG:NGN NI:NIO NL:EUR NO:NOK NP:NPR NR:AUD NU:NZD
NZ:NZD OM:OMR PA:PAB PE:PEN PF:XPF PG:PGK PH:PHP PK:PKR PL:PLN PM:EUR
PN:NZD PR:USD PS:ILS PT:EUR PW:USD PY:PYG QA:QAR RE:EUR RO:RON RS:RSD
RU:RUB RW:RWF SA:SAR SB:SBD SC:SCR SD:SDG SE:SEK SG:SGD SH:SHP SI:EUR
SJ:NOK SK:EUR SL:SLE SM:EUR SN:XOF SO:SOS SR:SRD SS:SSP ST:STN SV:USD
SX:XCG SY:SYP SZ:SZL TC:USD TD:XAF TF:EUR TG:XOF TH:THB TJ:TJS TK:NZD
TL:USD TM:TMT TN:TND TO:TOP TR:TRY TT:TTD TV:AUD TW:TWD TZ:TZS UA:UAH
UG:UGX UM:USD US:USD UY:UYU UZ:UZS VA:EUR VC:XCD VE:VES VG:USD VI:USD
VN:VND VU:VUV WF:XPF WS:WST XK:EUR YE:YER YT:EUR ZA:ZAR ZM:ZMW ZW:ZWG`;
const PROJECTS = {
  website: { name: "Website", hours: [[8, 16], [20, 40], [45, 80]], scope: [
    "A landing page or simple brochure site.",
    "A multipage site with a CMS or a standard integration.",
    "A custom site with complex content, features, or integrations."
  ] },
  chatbot: { name: "Chatbot", hours: [[6, 12], [15, 30], [35, 65]], scope: [
    "A focused FAQ bot for one channel.",
    "A chatbot with a knowledge base and one integration.",
    "A multichannel chatbot with complex data, handoff, or evaluation."
  ] },
  agents: { name: "AI agent(s)", hours: [[12, 24], [28, 55], [60, 110]], scope: [
    "One agent handling a narrow task with limited tools.",
    "An agent with several tools or a small coordinated agent team.",
    "Multiple agents with complex coordination, evaluation, and safeguards."
  ] },
  automation: { name: "Workflow automation", hours: [[5, 10], [12, 25], [30, 60]], scope: [
    "A straightforward workflow connecting two systems.",
    "A branched workflow with several systems and error handling.",
    "Multiple workflows with complex logic, approvals, or monitoring."
  ] }
};

const $ = id => document.getElementById(id);
const regions = new Intl.DisplayNames("en", { type: "region" });
const currencies = new Intl.DisplayNames("en", { type: "currency" });
const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });
const savedKey = "quote-studio.quotes.v1";
const ratesKey = "quote-studio.rates.v1";
const draftKey = "quote-studio.draft.v1";

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function persist(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function money(amount, currency) {
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency, currencyDisplay: "code"
  }).format(amount);
}

function priceRange(low, high, currency) {
  if (low === high) return money(low, currency);
  return `${money(low, currency)} – ${money(high, currency)}`;
}

function element(tag, value) {
  const node = document.createElement(tag);
  node.textContent = value;
  return node;
}

const countryCurrencies = Object.fromEntries(COUNTRY_DATA.split(/\s+/).map(item => item.split(":")));
const countryOptions = Object.keys(countryCurrencies)
  .sort((a, b) => regions.of(a).localeCompare(regions.of(b)));
for (const code of countryOptions) {
  $("country").add(new Option(regions.of(code), code));
}

for (const [key, project] of Object.entries(PROJECTS)) {
  const option = document.createElement("label");
  const radio = document.createElement("input");
  Object.assign(radio, { type: "radio", name: "project-type", value: key });
  option.append(radio, document.createTextNode(project.name));
  $("types").append(option);
}

let exchange = read(ratesKey, null);
let rates = exchange?.rates ?? { USD: 1 };
let rateNotice = "";
let quotes = read(savedKey, []);
const draft = read(draftKey, {});
const draftFields = ["client", "country", "size", "notes", "mode", "currency", "fixed", "min-hours", "max-hours"];
const projectOptions = [...document.querySelectorAll('input[name="project-type"]')];
let originalAmount = draft.originalAmount ?? "";
let unfinished = draft.unfinished ?? Object.hasOwn(draft, "type");

function resetHours() {
  const type = projectOptions.find(option => option.checked).value;
  const [minimum, maximum] = PROJECTS[type].hours[Number($("size").value)];
  $("min-hours").value = String(minimum);
  $("max-hours").value = String(maximum);
}

function loadDraft(values) {
  for (const id of draftFields) {
    if (typeof values[id] === "string") $(id).value = values[id];
  }
  (projectOptions.find(option => option.value === values.type) ?? projectOptions[0]).checked = true;
  if (!Object.hasOwn(values, "min-hours") || !Object.hasOwn(values, "max-hours")) resetHours();
}

function getDraft() {
  const values = {};
  for (const id of draftFields) {
    values[id] = $(id).value;
  }
  values.type = projectOptions.find(option => option.checked).value;
  return values;
}

function saveDraft() {
  return persist(draftKey, { ...getDraft(), originalAmount, unfinished });
}

function render() {
  const values = getDraft();
  const project = PROJECTS[values.type];
  const size = Number(values.size);
  const minHours = Number(values["min-hours"]);
  const maxHours = Number(values["max-hours"]);
  const low = minHours * RATE;
  const high = maxHours * RATE;
  const validHours = minHours > 0 && maxHours >= minHours && Number.isFinite(high);
  const hoursText = minHours === maxHours ? String(minHours) : `${minHours}–${maxHours}`;
  const localCurrency = countryCurrencies[values.country];
  const localRate = rates[localCurrency];
  const country = values.country ? regions.of(values.country) : "";
  const fixed = values.mode === "fixed";
  const validFixed = Boolean(values.fixed) && $("fixed").validity.valid;
  const waitingForRate = values.currency === "auto" && Boolean(country) && !localRate;
  const quoteCurrency = values.currency === "USD" ? "USD" : localCurrency;
  const quoteRate = rates[quoteCurrency];

  $("scope").textContent = project.scope[size];
  $("estimate-error").hidden = validHours;
  $("estimate-error").textContent = validHours ? "" : "Enter two positive values with the minimum at or below the maximum.";
  $("usd-range").textContent = validHours ? priceRange(low, high, "USD") : "—";
  $("hours").textContent = validHours ? `${hoursText} hours at $30 USD per hour` : "Hourly rate: $30 USD";
  $("local-label").textContent = country ? `${country} · ${localCurrency}` : "Client currency";
  $("local-range").textContent = validHours && localRate ? priceRange(low * localRate, high * localRate, localCurrency) : "—";
  $("local-status").textContent = country
    ? localRate ? (localCurrency === "USD" ? "USD is the local currency." : `1 USD = ${localRate} ${localCurrency} · ${date.format(exchange.updated * 1000)}`)
      : `${localCurrency} rate unavailable.`
    : "Select the client’s country to see a local estimate.";
  $("currency-status").hidden = !waitingForRate;
  $("currency-status").textContent = waitingForRate ? "Choose USD if the local rate is unavailable." : "";
  $("fixed-row").hidden = !fixed;
  $("original-quote").hidden = !originalAmount;
  $("original-quote").textContent = originalAmount ? `Original quoted price: ${originalAmount}` : "";

  let message = "";
  let amount = "";
  if (validHours && country && quoteRate && (!fixed || validFixed)) {
    amount = fixed ? money(Number(values.fixed) * quoteRate, quoteCurrency)
      : priceRange(low * quoteRate, high * quoteRate, quoteCurrency);
    const greeting = values.client.trim() ? `Hi ${values.client.trim()},` : "Hi there,";
    const scope = values.notes.trim() || project.scope[size];
    const pricing = fixed ? `My quote for this scope is ${amount}.`
      : `My estimated price for this scope is ${amount}, based on ${hoursText} hours of work.`;
    message = [greeting, `Thanks for reaching out about your ${project.name.toLowerCase()} project.`,
      `Proposed scope\n${scope}`, pricing,
      "If this looks good, please let me know and we can confirm the scope and next steps."].join("\n\n");
  }
  $("preview").value = message;
  $("preview").placeholder = !validHours ? "Enter a valid range of estimated hours."
    : !country ? "Select a country to prepare the quote."
    : waitingForRate ? "Wait for the local rate or select USD." : "Enter a valid final USD price.";
  $("copy").disabled = !message;
  $("save").disabled = !message;
  return { country, project: project.name, amount, message, quoteCurrency };
}

function showRates() {
  const query = $("search").value.trim().toLowerCase();
  const rows = Object.entries(rates).sort(([a], [b]) => a.localeCompare(b))
    .filter(([code]) => `${code} ${currencies.of(code)}`.toLowerCase().includes(query))
    .map(([code, value]) => {
      const row = document.createElement("tr");
      const format = number => number.toLocaleString("en-US", { maximumSignificantDigits: 8 });
      row.append(...[`${code} · ${currencies.of(code)}`, format(value), format(1 / value)]
        .map(cell => element("td", cell)));
      return row;
    });
  if (!rows.length) {
    const row = document.createElement("tr");
    const cell = element("td", "No currencies match your search.");
    cell.colSpan = 3;
    row.append(cell);
    rows.push(row);
  }
  $("rate-rows").replaceChildren(...rows);
  $("rate-status").textContent = [
    exchange ? `Rates dated ${date.format(exchange.updated * 1000)}.` : "Only USD is available until rates load.",
    rateNotice
  ].filter(Boolean).join(" ");
}

async function refreshRates(force = false) {
  if ($("refresh").disabled || (!force && exchange?.next * 1000 > Date.now())) return;
  $("refresh").disabled = true;
  rateNotice = "Checking for updated rates…";
  showRates();
  try {
    const response = await fetch("https://open.er-api.com/v6/latest/USD", {
      signal: AbortSignal.timeout(10000), cache: "no-store"
    });
    if (!response.ok) throw new Error("Rate request failed");
    const data = await response.json();
    if (data.result !== "success" || data.base_code !== "USD" || data.rates?.USD !== 1 ||
        !Number.isFinite(data.time_last_update_unix) || !Number.isFinite(data.time_next_update_unix)) {
      throw new Error("Unexpected exchange data");
    }
    const validRates = Object.fromEntries(Object.entries(data.rates)
      .filter(([code, value]) => /^[A-Z]{3}$/.test(code) && Number.isFinite(value) && value > 0));
    exchange = { rates: validRates, updated: data.time_last_update_unix, next: data.time_next_update_unix };
    rates = validRates;
    persist(ratesKey, exchange);
    rateNotice = "";
  } catch {
    rateNotice = exchange ? "Refresh failed. Showing the last saved rates." : "Rates could not load. Try refreshing.";
  } finally {
    $("refresh").disabled = false;
    showRates();
    render();
  }
}

async function copyMessage(message, status, fallback) {
  try {
    await navigator.clipboard.writeText(message);
    status.textContent = "Message copied.";
  } catch {
    if (fallback) {
      fallback.focus();
      fallback.select();
      status.textContent = "Message selected. Press Command+C or Ctrl+C to copy.";
    } else {
      status.textContent = "Clipboard unavailable. Select the saved message and copy it.";
    }
  }
}

function showHistory() {
  const list = $("saved-list");
  list.replaceChildren();
  if (!quotes.length) {
    list.append(element("p", "No quotes saved yet."));
    return;
  }
  for (const quote of quotes) {
    const item = document.createElement("details");
    item.className = "saved";
    const title = quote.client ? `${quote.client} · ${quote.project}` : quote.project;
    const summary = element("summary", `${title} · ${quote.amount}`);
    const metadata = element("p", `${quote.country} · ${date.format(new Date(quote.savedAt))}`);
    metadata.className = "hint";
    const copy = element("button", "Copy saved message");
    copy.addEventListener("click", () => copyMessage(quote.message, $("history-status")));
    const actions = element("div", "");
    actions.className = "actions";
    actions.append(copy);
    if (quote.draft) {
      const revise = element("button", "Open as revision");
      revise.addEventListener("click", () => {
        if (unfinished && !window.confirm("Replace your unfinished draft with this quote revision?")) return;
        loadDraft(quote.draft);
        originalAmount = quote.amount;
        unfinished = true;
        $("feedback").textContent = saveDraft() ? "" : "This browser could not store your draft.";
        $("history-status").textContent = "";
        render();
        location.hash = "#estimate";
        refreshRates();
      });
      actions.append(revise);
    } else {
      const legacy = element("p", "This quote was saved before project details were stored for revisions.");
      legacy.className = "hint";
      actions.append(legacy);
    }
    item.append(summary, metadata, element("pre", quote.message), actions);
    list.append(item);
  }
}

function navigate() {
  const views = ["estimate", "history", "rates"];
  const view = views.includes(location.hash.slice(1)) ? location.hash.slice(1) : "estimate";
  for (const id of views) $(id).hidden = id !== view;
  for (const link of document.querySelectorAll("nav a")) {
    if (link.hash === `#${view}`) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  window.scrollTo(0, 0);
}

$("project").addEventListener("submit", event => event.preventDefault());
$("estimate").addEventListener("input", event => {
  if (event.target === $("preview")) return;
  if (event.target === $("size") || projectOptions.includes(event.target)) resetHours();
  unfinished = true;
  $("feedback").textContent = saveDraft() ? "" : "This browser could not store your draft.";
  render();
});
$("copy").addEventListener("click", () => copyMessage($("preview").value, $("feedback"), $("preview")));
$("save").addEventListener("click", () => {
  const quote = render();
  if (!quote.message) return;
  const updated = [{ ...quote, client: $("client").value.trim(), countryCode: $("country").value,
    draft: getDraft(), savedAt: new Date().toISOString() }, ...quotes];
  if (!persist(savedKey, updated)) {
    $("feedback").textContent = "This browser could not save the quote.";
    return;
  }
  quotes = updated;
  unfinished = false;
  const draftSaved = saveDraft();
  showHistory();
  $("feedback").textContent = draftSaved ? "Quote saved." : "Quote saved. This browser could not update the draft.";
});
$("refresh").addEventListener("click", () => refreshRates(true));
$("search").addEventListener("input", showRates);
window.addEventListener("hashchange", navigate);
window.addEventListener("online", () => refreshRates());
window.addEventListener("focus", () => {
  if (!$("refresh").disabled) refreshRates();
});

loadDraft(draft);
navigate();
render();
showHistory();
showRates();
refreshRates();
