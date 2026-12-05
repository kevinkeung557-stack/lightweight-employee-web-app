"use strict";

const config = window.TEAMDESK_CONFIG;
const $ = selector => document.querySelector(selector);
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const initials = name => name.trim().split(/\s+/).slice(0, 2).map(part => [...part][0]).join("").toUpperCase();
const main = $("#main");
const dialog = $("#dialog");
const storageKey = "teamdesk:" + config.company.name + ":" + config.employee.email;
const navItems = [
  ["home", "Home", "⌂"], ["inbox", "Inbox", "✉"], ["tasks", "Tasks", "✓"],
  ["calendar", "Calendar", "▦"], ["people", "People", "◎"], ["resources", "Resources", "▤"]
];
const data = Object.fromEntries(["tasks", "events", "readMail", "sent"].map(name => [name, null]));
const defaults = { tasks: config.tasks, events: [], readMail: [], sent: [] };
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
  for (const name of Object.keys(data)) data[name] = Array.isArray(saved[name]) ? saved[name] : structuredClone(defaults[name]);
} catch {
  Object.assign(data, structuredClone(defaults));
}

const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: config.company.timeZone, year: "numeric", month: "2-digit", day: "2-digit"
});
const today = () => {
  const values = Object.fromEntries(dayFormatter.formatToParts().map(part => [part.type, part.value]));
  return values.year + "-" + values.month + "-" + values.day;
};
const dateOf = date => new Date(date + "T12:00:00Z");
const dateShift = (date, amount) => {
  const result = dateOf(date);
  result.setUTCDate(result.getUTCDate() + amount);
  return result.toISOString().slice(0, 10);
};
const dateLabel = (date, options) => dateOf(date).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
const clock = time => new Date("2000-01-01T" + time + ":00Z").toLocaleTimeString("en-US", {
  timeZone: "UTC", hour: "numeric", minute: "2-digit"
});
const allEvents = () => config.events.map(event => ({ ...event, date: dateShift(today(), event.offset) })).concat(data.events);
const eventsOn = date => allEvents().filter(event => event.date === date).sort((a, b) => a.time.localeCompare(b.time));
const unread = mail => mail.unread && !data.readMail.includes(mail.id);
let selectedDate = today();
let inboxFilter = "inbox";
let taskFilter = "all";
let page = "home";
let toastTimer;

function notify(text) {
  const toast = $("#toast");
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2800);
}

function save(message) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
    if (message) notify(message);
  } catch {
    notify("Saved for this visit. Browser storage is unavailable.");
  }
}

function row({ title, detail, addon = "", leading = "", action = "", id = "" }) {
  const copy = `<span class="row-copy"><strong>${escapeHtml(title)}</strong><small>${escapeHtml(detail)}</small></span>`;
  return action
    ? `<button class="row" data-action="${action}" data-id="${escapeHtml(id)}">${leading}${copy}${addon}</button>`
    : `<div class="row">${leading}${copy}${addon}</div>`;
}

function heading(title, description, action = "") {
  return `<header class="page-head"><div><h1>${title}</h1><p class="muted">${description}</p></div>${action}</header>`;
}
function panel(title, content, route = "", linkText = "View all") {
  return `<section class="card"><div class="section-head"><h2>${title}</h2>
    ${route ? `<a class="link" href="#${route}">${linkText}</a>` : ""}</div>${content}</section>`;
}
const empty = text => `<p class="empty">${text}</p>`;
const button = (label, action, style = "primary") => `<button type="button" class="${style}" data-action="${action}">${label}</button>`;
const avatar = person => `<span class="avatar ${escapeHtml(person.tone || "sage")}">${escapeHtml(initials(person.name))}</span>`;

function taskRows(tasks) {
  return tasks.map(task => `<label class="row ${task.done ? "task-done" : ""}">
    <input type="checkbox" data-task="${escapeHtml(task.id)}" ${task.done ? "checked" : ""}>
    <span class="row-copy"><strong>${escapeHtml(task.title)}</strong><small>${escapeHtml(task.team)} · ${escapeHtml(task.due)}</small></span>
  </label>`).join("") || empty("No tasks in this view.");
}

function eventRows(events) {
  return events.map(event => row({
    title: event.title,
    detail: event.location || event.team,
    leading: `<span class="event-time">${clock(event.time)}</span>`,
    action: "event", id: event.id
  })).join("") || empty("Nothing scheduled.");
}

function renderHome() {
  const unfinished = data.tasks.filter(task => !task.done);
  const notices = config.announcements.map(notice => `<button class="row notice" data-action="notice" data-id="${escapeHtml(notice.id)}">
    <span class="pill">${escapeHtml(notice.tag)}</span><strong>${escapeHtml(notice.title)}</strong><p>${escapeHtml(notice.summary)}</p>
  </button>`).join("");
  const quickLinks = navItems.filter(([key]) => ["inbox", "calendar", "people", "resources"].includes(key))
    .map(([key, label, icon]) => `<a href="#${key}"><span aria-hidden="true">${icon}</span>${label}</a>`).join("");
  return `<section class="hero"><div><p class="eyebrow">${dateLabel(today(), { weekday: "long", month: "long", day: "numeric" })}</p>
    <h1>Welcome, ${escapeHtml(config.employee.name.split(" ")[0])}.</h1><p>Here’s what’s on your team’s radar today.</p></div>
    <div class="hero-aside"><strong>${unfinished.length}</strong><span>${unfinished.length === 1 ? "open task" : "open tasks"}</span></div></section>
    <div class="dashboard">
      <div class="stack">${panel("My tasks", taskRows(unfinished.slice(0, 4)), "tasks")}
      ${panel("Announcements", notices || empty("No announcements."))}</div>
      <div class="stack">${panel("Today’s schedule", eventRows(eventsOn(today())), "calendar", "Calendar")}
      ${panel("Quick links", `<div class="chip-list">${quickLinks}</div>`)}</div>
    </div>`;
}

function filters(options, selected, action) {
  return `<div class="task-filter" role="group">${options.map(([id, label]) =>
    `<button type="button" class="secondary" data-action="${action}" data-id="${id}" aria-pressed="${selected === id}">${label}</button>`
  ).join("")}</div>`;
}

function renderInbox() {
  const list = inboxFilter === "sent" ? data.sent : config.mail;
  const rows = list.map(mail => {
    const isSent = inboxFilter === "sent";
    return row({ title: mail.subject, detail: (isSent ? "To " + mail.to : mail.from) + " · " + mail.time,
      leading: isSent ? "" : avatar({ name: mail.from }),
      addon: unread(mail) ? '<span class="unread" aria-label="Unread"></span>' : "",
      action: isSent ? "sent-mail" : "read-mail", id: mail.id });
  }).join("");
  return heading("Inbox", "Team updates and conversations.", button("Write email", "compose"))
    + `<section class="card">${filters([["inbox","Inbox"],["sent","Sent"]], inboxFilter, "mail-filter")}
      ${rows || empty("No messages yet.")}</section>`;
}

function renderTasks() {
  const matching = data.tasks.filter(task => taskFilter === "all" || task.done === (taskFilter === "done"));
  return heading("Tasks", "Keep track of the work you own.", button("Add task", "add-task"))
    + `<section class="card">${filters([["all","All"],["open","Open"],["done","Done"]], taskFilter, "task-filter")}
      ${taskRows(matching)}</section>`;
}

function renderCalendar() {
  const sundayIndex = dateOf(selectedDate).getUTCDay();
  const week = dateShift(selectedDate, -((sundayIndex + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => dateShift(week, i));
  const controls = `<div class="calendar-tools"><h2>${dateLabel(week, { month: "long", year: "numeric" })}</h2>
    <div>${button("‹", "previous-week", "secondary").replace("type=", 'aria-label="Previous week" type=')}
    ${button("Today", "calendar-today", "secondary")}
    ${button("›", "next-week", "secondary").replace("type=", 'aria-label="Next week" type=')}</div></div>`;
  const strip = `<div class="week">${days.map(day =>
    `<button data-action="select-day" data-id="${day}" aria-pressed="${day === selectedDate}" aria-label="${dateLabel(day,{ weekday:"long", month:"long", day:"numeric" })}">
      <small>${dateLabel(day, { weekday: "short" })}</small><strong>${Number(day.slice(-2))}</strong></button>`
  ).join("")}</div>`;
  return heading("Calendar", "Find team meetings and book time together.", button("Add event", "add-event"))
    + `<section class="card">${controls}${strip}<h2>${dateLabel(selectedDate,{weekday:"long",month:"long",day:"numeric"})}</h2>${eventRows(eventsOn(selectedDate))}</section>`;
}

function renderPeople() {
  return heading("People", "Find someone by role or team.")
    + `<div class="people-grid">${config.people.map((person, index) => `<button class="card contact-card" data-action="person" data-id="${index}">
      ${avatar(person)}<span class="row-copy"><strong>${escapeHtml(person.name)}</strong><small>${escapeHtml(person.role)} · ${escapeHtml(person.team)}</small></span><span aria-hidden="true">›</span>
    </button>`).join("")}</div>`;
}

function renderResources() {
  return heading("Resources", "The information people reach for most.")
    + panel("Company guides", config.resources.map(resource => row({ title: resource.name, detail: resource.description, action: "resource", id: resource.id })).join(""));
}

const pages = { home: renderHome, inbox: renderInbox, tasks: renderTasks, calendar: renderCalendar, people: renderPeople, resources: renderResources };
function render() {
  const name = navItems.find(([key]) => key === page)[1];
  document.title = name + " · " + config.company.name;
  $("#breadcrumb").textContent = name;
  const links = ([key, label, icon]) => `<a class="nav-item ${key === page ? "active" : ""}" ${key === page ? 'aria-current="page"' : ""} href="#${key}">
    <span class="nav-icon" aria-hidden="true">${icon}</span><span>${label}</span></a>`;
  $("#desktop-nav").innerHTML = navItems.map(links).join("");
  $("#mobile-nav").innerHTML = navItems.filter(([key]) => key !== "resources").map(links).join("");
  main.innerHTML = pages[page]();
}

function navigate() {
  const route = location.hash.slice(1);
  page = Object.hasOwn(pages, route) ? route : "home";
  render();
  window.scrollTo(0, 0);
}

function showDialog(title, content) {
  $("#dialog-title").textContent = title;
  $("#dialog-content").innerHTML = content;
  if (!dialog.open) dialog.showModal();
  const first = dialog.querySelector("input, textarea");
  if (first) first.focus();
}

function showMail(mail, sent) {
  if (!mail) return;
  if (!sent && unread(mail)) {
    data.readMail.push(mail.id);
    save();
    render();
  }
  const replies = sent ? [] : data.sent.filter(item => item.inReplyTo === mail.id);
  const followups = replies.map(reply => `<div class="card"><strong>Your reply · ${escapeHtml(reply.time)}</strong><p class="read-body">${escapeHtml(reply.body)}</p></div>`).join("");
  showDialog(mail.subject, `<p class="muted">${escapeHtml(sent ? "To " + mail.to : mail.from)} · ${escapeHtml(mail.time)}</p>
    <p class="read-body">${escapeHtml(mail.body)}</p>${followups}
    ${sent ? "" : `<form data-form="reply" data-id="${escapeHtml(mail.id)}">
      <label class="field">Quick reply<textarea name="body" required maxlength="1000" placeholder="Write a reply"></textarea></label>
      <button class="primary">Save reply to Sent</button></form>`}`);
}

function compose(recipient = "") {
  showDialog("Write email", `<form data-form="compose">
    <label class="field">To<input name="to" type="email" value="${escapeHtml(recipient)}" required maxlength="180"></label>
    <label class="field">Subject<input name="subject" required maxlength="120"></label>
    <label class="field">Message<textarea name="body" required maxlength="1000"></textarea></label>
    <p class="muted">This preview stores messages in this browser.</p><button class="primary">Save to Sent</button></form>`);
}

function addTask() {
  showDialog("Add task", `<form data-form="task"><label class="field">Title<input name="title" required maxlength="120"></label>
    <label class="field">Due date<input name="due" type="date"></label><button class="primary">Add task</button></form>`);
}

function addEvent() {
  showDialog("Add event", `<form data-form="event"><label class="field">Title<input name="title" required maxlength="120"></label>
    <label class="field">Date<input name="date" type="date" value="${selectedDate}" required></label>
    <label class="field">Start time<input name="time" type="time" value="10:00" required></label>
    <label class="field">Location<input name="location" maxlength="120"></label><button class="primary">Add event</button></form>`);
}

function search() {
  showDialog("Search workspace", '<input class="search-input" id="search-query" type="search" placeholder="Search mail, people and resources" aria-label="Search"><div id="search-results"></div>');
  searchResults("");
}

function searchResults(query) {
  const options = [
    ...config.mail.map(item => [item.subject, item.from, "read-mail", item.id]),
    ...config.people.map((item,index) => [item.name, item.role+" · "+item.team, "person", index]),
    ...config.resources.map(item => [item.name, item.description, "resource", item.id])
  ];
  $("#search-results").innerHTML = options.filter(item => item.slice(0,2).join(" ").toLowerCase().includes(query.trim().toLowerCase()))
    .slice(0, 8).map(([title, detail, action, id]) => row({ title, detail, action, id })).join("") || empty("No matches.");
}

function openItem(collection, id, titleKey) {
  const item = collection.find(entry => entry.id === id);
  if (item) showDialog(item[titleKey], `<p class="read-body">${escapeHtml(item.body)}</p>`);
}

const actions = {
  close: () => dialog.close(),
  search,
  profile: () => showDialog(config.employee.name, `${avatar(config.employee)}<p>${escapeHtml(config.employee.role)}</p><p class="muted">${escapeHtml(config.employee.email)}</p><a class="link" href="./index.html">About this project</a>`),
  notice: id => openItem(config.announcements, id, "title"),
  resource: id => openItem(config.resources, id, "name"),
  person: id => {
    const person = config.people[Number(id)];
    if (person) showDialog(person.name, `${avatar(person)}<p>${escapeHtml(person.role)} · ${escapeHtml(person.team)}</p>
      <p class="muted">${escapeHtml(person.email)}</p>
      <button class="primary" data-action="compose-contact" data-id="${id}">Write email</button>`);
  },
  "read-mail": id => showMail(config.mail.find(mail => mail.id === id), false),
  "sent-mail": id => showMail(data.sent.find(mail => mail.id === id), true),
  "compose-contact": id => compose(config.people[Number(id)]?.email),
  compose: () => compose(),
  "mail-filter": id => { inboxFilter = id; render(); },
  "task-filter": id => { taskFilter = id; render(); },
  "add-task": addTask,
  "add-event": addEvent,
  "previous-week": () => { selectedDate = dateShift(selectedDate, -7); render(); },
  "next-week": () => { selectedDate = dateShift(selectedDate, 7); render(); },
  "calendar-today": () => { selectedDate = today(); render(); },
  "select-day": id => { selectedDate = id; render(); },
  event: id => {
    const event = allEvents().find(entry => entry.id === id);
    if (event) showDialog(event.title, `<p>${dateLabel(event.date,{weekday:"long",month:"long",day:"numeric"})} · ${clock(event.time)}</p>
      <p class="muted">${escapeHtml(event.location || event.team)}</p>`);
  }
};

document.addEventListener("click", event => {
  const control = event.target.closest("[data-action]");
  if (control) actions[control.dataset.action]?.(control.dataset.id);
});
document.addEventListener("input", event => {
  if (event.target.id === "search-query") searchResults(event.target.value);
});
document.addEventListener("change", event => {
  const task = event.target.dataset.task;
  if (!task) return;
  const entry = data.tasks.find(item => item.id === task);
  if (entry) { entry.done = event.target.checked; save(); render(); }
});
document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); search(); }
});

document.addEventListener("submit", event => {
  const form = event.target;
  const kind = form.dataset.form;
  if (!kind) return;
  event.preventDefault();
  const fields = Object.fromEntries(new FormData(form));
  const id = crypto.randomUUID?.() || String(Date.now());
  const value = field => fields[field].trim();
  if (kind === "task" || kind === "event") {
    const title = value("title");
    if (!title) return;
    if (kind === "task") {
      data.tasks.push({ id, title, team: "My tasks", due: fields.due || "No due date", done: false });
      taskFilter = "all";
    } else {
      data.events.push({ id, title, date: fields.date, time: fields.time, location: value("location"), team: "My calendar" });
      selectedDate = fields.date;
    }
    dialog.close();
    save(kind === "task" ? "Task added" : "Event added");
    render();
    return;
  }
  const reply = kind === "reply" ? config.mail.find(mail => mail.id === form.dataset.id) : null;
  const subject = reply ? "Re: " + reply.subject : value("subject");
  const body = value("body");
  if (!subject || !body) return;
  data.sent.unshift({
    id, to: reply ? reply.email : value("to"), subject, body, inReplyTo: reply?.id,
    time: new Date().toLocaleTimeString("en-US", { timeZone: config.company.timeZone, hour: "numeric", minute: "2-digit" })
  });
  save("Saved to Sent");
  if (reply) {
    showMail(reply, false);
  } else {
    inboxFilter = "sent";
    dialog.close();
    if (page === "inbox") render();
    else location.hash = "inbox";
  }
});

if (/^#[0-9a-f]{6}$/i.test(config.company.accent)) document.documentElement.style.setProperty("--accent", config.company.accent);
$("#company-name").textContent = config.company.name;
$("#mobile-company").textContent = config.company.name;
$("#account-name").textContent = config.employee.name;
$("#account-role").textContent = config.employee.role;
$("#account-avatar").textContent = initials(config.employee.name);
$("#top-avatar").textContent = initials(config.employee.name);
window.addEventListener("hashchange", navigate);
navigate();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
