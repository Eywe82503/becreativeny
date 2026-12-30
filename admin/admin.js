/* BE Creative admin portal */
(function () {
  "use strict";
  var C = window.BE_CONFIG || {};
  var URL_ = (C.supabaseUrl || "").replace(/\/$/, ""), KEY = C.supabaseAnonKey || "";
  var app = document.getElementById("app");
  var S = JSON.parse(sessionStorage.getItem("be_s") || "null");

  // ---------- helpers ----------
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return "$" + (Number(n) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function day(d) { if (!d) return ""; var x = new Date(d); return isNaN(x) ? d : x.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function $(sel, root) { return (root || app).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || app).querySelectorAll(sel)); }
  function val(sel) { var e = $(sel); return e ? e.value.trim() : ""; }
  function pill(s) { return '<span class="pill s-' + esc(s) + '">' + esc(s) + "</span>"; }
  function totals(items, tax) {
    var sub = items.reduce(function (a, i) { return a + (Number(i.qty) || 0) * (Number(i.unit_price) || 0); }, 0);
    var t = sub * (Number(tax) || 0) / 100; return { sub: sub, tax: t, total: sub + t };
  }
  function flash(text, ok) { var m = $("#msg"); if (m) { m.className = "msg " + (ok ? "ok" : "err"); m.textContent = text; m.style.display = "block"; window.scrollTo(0, 0); } }

  // ---------- auth + api ----------
  function save(s) { S = s; if (s) sessionStorage.setItem("be_s", JSON.stringify(s)); else sessionStorage.removeItem("be_s"); }
  async function authCall(grant, body) {
    var r = await fetch(URL_ + "/auth/v1/token?grant_type=" + grant, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) throw new Error(j.error_description || j.msg || "Sign-in failed");
    save({ at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in - 60) * 1000, email: j.user && j.user.email });
  }
  async function token() {
    if (!S) throw new Error("signed out");
    if (Date.now() > S.exp) { try { await authCall("refresh_token", { refresh_token: S.rt }); } catch (e) { save(null); route(); throw e; } }
    return S.at;
  }
  async function api(path, opt) {
    opt = opt || {};
    var r = await fetch(URL_ + "/rest/v1/" + path, {
      method: opt.method || "GET",
      headers: Object.assign({ apikey: KEY, Authorization: "Bearer " + (await token()), "Content-Type": "application/json", Prefer: "return=representation" }, opt.headers || {}),
      body: opt.body ? JSON.stringify(opt.body) : undefined
    });
    if (r.status === 401) { save(null); route(); throw new Error("Please sign in again."); }
    var t = await r.text(); var j = t ? JSON.parse(t) : null;
    if (!r.ok) throw new Error((j && (j.message || j.hint)) || ("Error " + r.status));
    return j;
  }
  var db = {
    list: function (t, q) { return api(t + "?" + (q || "select=*&order=id.desc")); },
    get: async function (t, id, sel) { var r = await api(t + "?select=" + (sel || "*") + "&id=eq." + id); return r[0]; },
    add: async function (t, row) { var r = await api(t, { method: "POST", body: row }); return r[0]; },
    upd: async function (t, id, row) { var r = await api(t + "?id=eq." + id, { method: "PATCH", body: row }); return r[0]; },
    del: function (t, q) { return api(t + "?" + q, { method: "DELETE" }); }
  };
  async function replaceItems(table, key, id, items) {
    await db.del(table, key + "=eq." + id);
    var rows = items.filter(function (i) { return i.description; }).map(function (i, n) { var o = { description: i.description, qty: Number(i.qty) || 0, unit_price: Number(i.unit_price) || 0, sort: n }; o[key] = id; return o; });
    if (rows.length) await api(table, { method: "POST", body: rows });
  }

  // ---------- layout ----------
  var TABS = [["quotes", "Quotes"], ["customers", "Customers"], ["invoices", "Invoices"], ["products", "Products"], ["signups", "Sign-ups"]];
  function shell(tab, inner) {
    app.innerHTML = '<div class="top"><img src="../assets/logo.png" alt=""><b>BE Creative Admin</b><nav>' +
      TABS.map(function (t) { return '<a href="#/' + t[0] + '"' + (tab === t[0] ? ' class="on"' : "") + ">" + t[1] + "</a>"; }).join("") +
      '</nav><span class="muted">' + esc(S && S.email) + '</span><button class="btn ghost" id="out">Sign out</button></div><main><div id="msg" style="display:none"></div>' + inner + "</main>";
    $("#out").onclick = function () { save(null); location.hash = ""; route(); };
  }
  function loading(tab) { shell(tab, '<p class="muted">Loading…</p>'); }

  function loginView(note) {
    if (!URL_ || !KEY) { app.innerHTML = '<div class="login card"><img src="../assets/logo.png" alt=""><h1>Admin</h1><p>The portal isn\'t connected to its database yet.</p></div>'; return; }
    app.innerHTML = '<form class="login card" id="lf"><img src="../assets/logo.png" alt=""><h1>Sign in</h1><div id="msg" style="display:none"></div>' +
      '<label>Email<input type="email" id="em" autocomplete="username" required></label><br>' +
      '<label>Password<input type="password" id="pw" autocomplete="current-password" required></label><br>' +
      '<button class="btn" style="width:100%">Sign in</button><p class="muted" style="text-align:center"><a href="#" id="fg">Forgot password?</a></p></form>';
    if (note) flash(note, true);
    $("#lf").onsubmit = async function (e) {
      e.preventDefault(); try { await authCall("password", { email: val("#em"), password: $("#pw").value }); route(); } catch (err) { flash(err.message); }
    };
    $("#fg").onclick = async function (e) {
      e.preventDefault(); var em = val("#em"); if (!em) return flash("Type your email first.");
      await fetch(URL_ + "/auth/v1/recover", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ email: em }) });
      flash("If that email is an admin, a reset link is on its way.", true);
    };
  }

  // ---------- items editor (quotes + invoices) ----------
  function itemsTable(items) {
    return '<table class="items"><thead><tr><th>Description</th><th>Qty</th><th>Unit price</th><th>Amount</th><th></th></tr></thead><tbody>' +
      items.map(itemRow).join("") + '</tbody></table><button type="button" class="btn ghost" id="addi" style="margin-top:8px">+ Add line</button>';
  }
  function itemRow(i) {
    i = i || {};
    return '<tr><td><input class="d" value="' + esc(i.description) + '" placeholder="What it is"></td><td class="n"><input class="q" type="number" step="any" value="' + esc(i.qty == null ? 1 : i.qty) + '"></td>' +
      '<td class="n"><input class="u" type="number" step="0.01" value="' + esc(i.unit_price == null ? "" : i.unit_price) + '"></td><td class="n amt"></td><td class="x"><button type="button" class="btn ghost rm">×</button></td></tr>';
  }
  function readItems() { return $$(".items tbody tr").map(function (r) { return { description: $(".d", r).value.trim(), qty: $(".q", r).value, unit_price: $(".u", r).value }; }); }
  function wireItems() {
    function calc() {
      $$(".items tbody tr").forEach(function (r) { $(".amt", r).textContent = money((Number($(".q", r).value) || 0) * (Number($(".u", r).value) || 0)); });
      var t = totals(readItems(), val("#tax")); var e = $("#tots");
      if (e) e.innerHTML = "Subtotal " + money(t.sub) + (t.tax ? " · Tax " + money(t.tax) : "") + "<br><b>Total " + money(t.total) + "</b>";
    }
    app.addEventListener("input", calc);
    app.addEventListener("click", function (e) { if (e.target.classList.contains("rm")) { e.target.closest("tr").remove(); calc(); } });
    $("#addi").onclick = function () { $(".items tbody").insertAdjacentHTML("beforeend", itemRow()); calc(); };
    calc();
  }
  async function customerOptions(sel) {
    var cs = await db.list("customers", "select=id,name,company&order=name.asc");
    return '<option value="">No customer</option>' + cs.map(function (c) { return '<option value="' + c.id + '"' + (c.id === sel ? " selected" : "") + ">" + esc(c.name + (c.company ? " (" + c.company + ")" : "")) + "</option>"; }).join("");
  }

  // ---------- quotes ----------
  async function quotesView() {
    loading("quotes");
    var qs = await db.list("quotes", "select=*,customers(name),quote_items(qty,unit_price)&order=id.desc");
    var f = sessionStorage.getItem("be_qf") || "open";
    var shown = qs.filter(function (q) { return f === "all" || (f === "open" ? (q.status === "new" || q.status === "sent") : q.status === f); });
    shell("quotes", '<div class="row"><h1>Quotes</h1><span class="sp"></span><select id="qf">' +
      [["open", "Open (new and sent)"], ["new", "New"], ["sent", "Sent"], ["approved", "Approved"], ["lost", "Lost"], ["all", "All"]].map(function (o) { return '<option value="' + o[0] + '"' + (f === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") +
      '</select><button class="btn" id="nq">New quote</button></div><div class="card">' +
      (shown.length ? '<table><thead><tr><th>#</th><th>Date</th><th>Customer</th><th>Request</th><th>Total</th><th>Status</th></tr></thead><tbody>' + shown.map(function (q) {
        var who = (q.customers && q.customers.name) || q.contact_name || "—";
        return '<tr class="click" data-id="' + q.id + '"><td>Q-' + q.id + "</td><td>" + day(q.created_at) + "</td><td>" + esc(who) + (q.source === "website" ? ' <span class="muted">(website)</span>' : "") +
          "</td><td>" + esc((q.request || "").slice(0, 70)) + "</td><td>" + money(totals(q.quote_items || [], q.tax_rate).total) + "</td><td>" + pill(q.status) + "</td></tr>";
      }).join("") + "</tbody></table>" : '<p class="muted">No quotes here yet.</p>') + "</div>");
    $("#qf").onchange = function () { sessionStorage.setItem("be_qf", this.value); quotesView(); };
    $("#nq").onclick = async function () { var q = await db.add("quotes", { source: "admin", status: "new" }); location.hash = "#/quote/" + q.id; };
    $$("tr.click").forEach(function (r) { r.onclick = function () { location.hash = "#/quote/" + r.dataset.id; }; });
  }
  async function quoteView(id) {
    loading("quotes");
    var q = await db.get("quotes", id, "*,quote_items(*),invoices(id,number)");
    if (!q) return shell("quotes", "<p>Quote not found.</p>");
    var items = (q.quote_items || []).sort(function (a, b) { return a.sort - b.sort; });
    var inv = (q.invoices || [])[0];
    shell("quotes", '<div class="row"><h1>Quote Q-' + q.id + '</h1>' + pill(q.status) + '<span class="sp"></span><a href="#/quotes">← All quotes</a></div>' +
      (q.source === "website" ? '<div class="card"><h2 style="margin-top:0">Request from the website</h2><div class="grid">' +
        [["Name", q.contact_name], ["Phone", q.contact_phone], ["Email", q.contact_email], ["Item number", q.item_number], ["How many", q.quantity], ["Needed by", q.needed_by], ["Ordering for", q.ordering_for], ["Organization or event", q.org_name], ["Budget", q.budget], ["Can we text them?", q.can_text === "yes" ? "Yes" : q.can_text === "no" ? "No" : ""]].map(function (x) { return "<div><label>" + x[0] + "</label>" + esc(x[1] || "—") + "</div>"; }).join("") +
        '</div><p style="white-space:pre-wrap">' + esc(q.request) + "</p>" + (q.design_image && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(q.design_image) ? '<p><strong>Their design</strong></p><img src="' + q.design_image + '" alt="Design the visitor made" style="max-width:320px;width:100%;border-radius:12px">' : "") + (q.file_path ? '<p><strong>Their file:</strong> ' + esc(q.file_name || 'attached file') + ' <button class="btn ghost" id="opf">Open file</button></p>' : "") + (q.customer_id ? "" : '<button class="btn ghost" id="mkc">Save as a new customer</button>') + "</div>" : "") +
      '<div class="card"><div class="grid"><label>Customer<select id="cust">' + (await customerOptions(q.customer_id)) + '</select></label><label>Status<select id="st">' +
      ["new", "sent", "approved", "lost"].map(function (s) { return '<option value="' + s + '"' + (q.status === s ? " selected" : "") + ">" + s[0].toUpperCase() + s.slice(1) + "</option>"; }).join("") +
      '</select></label><label>Tax %<input id="tax" type="number" step="0.001" value="' + esc(q.tax_rate) + '"></label></div>' +
      (q.source === "admin" ? '<br><label>What they asked for<textarea id="req">' + esc(q.request) + "</textarea></label>" : "") +
      "<h2>Items and prices</h2>" + itemsTable(items.length ? items : [{}]) + '<p class="tot" id="tots"></p><label>Notes (only you see these)<textarea id="notes">' + esc(q.notes) + "</textarea></label><br>" +
      '<div class="row"><button class="btn" id="sv">Save quote</button>' + (inv ? '<a class="btn ghost" href="#/invoice/' + inv.id + '">Open invoice #' + inv.number + "</a>" : '<button class="btn coral" id="mki">Make invoice</button>') +
      '<span class="sp"></span><button class="btn red" id="dq">Delete</button></div></div>');
    wireItems();
    async function store() {
      var row = { customer_id: val("#cust") ? Number(val("#cust")) : null, status: val("#st"), tax_rate: Number(val("#tax")) || 0, notes: val("#notes") || null };
      if ($("#req")) row.request = val("#req");
      await db.upd("quotes", id, row); await replaceItems("quote_items", "quote_id", id, readItems());
    }
    $("#sv").onclick = async function () { try { await store(); await quoteView(id); flash("Quote saved.", true); } catch (e) { flash(e.message); } };
    if ($("#opf")) $("#opf").onclick = async function () {
      var w = window.open("", "_blank");
      try {
        var r = await fetch(URL_ + "/storage/v1/object/sign/quote-files/" + q.file_path.split("/").map(encodeURIComponent).join("/"), { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + (await token()), "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: 600 }) });
        var j = await r.json(); if (!r.ok || !j.signedURL) throw new Error(j.message || "Couldn't open the file.");
        w.location = URL_ + "/storage/v1" + j.signedURL;
      } catch (e) { if (w) w.close(); flash(e.message); }
    };
    if ($("#mkc")) $("#mkc").onclick = async function () {
      try { var c = await db.add("customers", { name: q.contact_name || "New customer", phone: q.contact_phone, email: q.contact_email }); await db.upd("quotes", id, { customer_id: c.id }); await quoteView(id); flash("Customer saved.", true); } catch (e) { flash(e.message); }
    };
    if ($("#mki")) $("#mki").onclick = async function () {
      try {
        await store();
        var i = await db.add("invoices", { customer_id: val("#cust") ? Number(val("#cust")) : null, quote_id: Number(id), tax_rate: Number(val("#tax")) || 0, issue_date: today() });
        await replaceItems("invoice_items", "invoice_id", i.id, readItems());
        if (val("#st") !== "approved") await db.upd("quotes", id, { status: "approved" });
        location.hash = "#/invoice/" + i.id;
      } catch (e) { flash(e.message); }
    };
    $("#dq").onclick = async function () { if (!confirm("Delete quote Q-" + id + "? This can't be undone.")) return; await db.del("quotes", "id=eq." + id); location.hash = "#/quotes"; };
  }

  // ---------- customers ----------
  async function customersView() {
    loading("customers");
    var cs = await db.list("customers", "select=*&order=name.asc");
    shell("customers", '<div class="row"><h1>Customers</h1><span class="sp"></span><input id="cq" placeholder="Search" style="padding:8px 10px;border:1px solid var(--line);border-radius:9px"><button class="btn" id="nc">New customer</button></div><div class="card"><table><thead><tr><th>Name</th><th>Company</th><th>Phone</th><th>Email</th></tr></thead><tbody>' +
      cs.map(function (c) { return '<tr class="click" data-id="' + c.id + '" data-s="' + esc([c.name, c.company, c.phone, c.email].join(" ").toLowerCase()) + '"><td>' + esc(c.name) + "</td><td>" + esc(c.company) + "</td><td>" + esc(c.phone) + "</td><td>" + esc(c.email) + "</td></tr>"; }).join("") +
      "</tbody></table>" + (cs.length ? "" : '<p class="muted">No customers yet.</p>') + "</div>");
    $("#nc").onclick = function () { location.hash = "#/customer/new"; };
    $("#cq").oninput = function () { var t = this.value.toLowerCase(); $$("tr.click").forEach(function (r) { r.style.display = r.dataset.s.indexOf(t) >= 0 ? "" : "none"; }); };
    $$("tr.click").forEach(function (r) { r.onclick = function () { location.hash = "#/customer/" + r.dataset.id; }; });
  }
  async function customerView(id) {
    loading("customers");
    var c = id === "new" ? {} : await db.get("customers", id, "*,quotes(id,created_at,status),invoices(id,number,issue_date,status,tax_rate,invoice_items(qty,unit_price))");
    if (!c) return shell("customers", "<p>Customer not found.</p>");
    var f = function (k, l, t) { return "<label>" + l + '<input id="c_' + k + '" type="' + (t || "text") + '" value="' + esc(c[k]) + '"></label>'; };
    shell("customers", '<div class="row"><h1>' + (id === "new" ? "New customer" : esc(c.name)) + '</h1><span class="sp"></span><a href="#/customers">← All customers</a></div><div class="card"><div class="grid">' +
      f("name", "Name") + f("company", "Company") + f("phone", "Phone", "tel") + f("email", "Email", "email") + '</div><br><label>Address<textarea id="c_address">' + esc(c.address) + '</textarea></label><br><label>Notes<textarea id="c_notes">' + esc(c.notes) + "</textarea></label><br>" +
      '<div class="row"><button class="btn" id="sc">Save customer</button>' + (id === "new" ? "" : '<button class="btn ghost" id="cq2">New quote for them</button><span class="sp"></span><button class="btn red" id="dc">Delete</button>') + "</div></div>" +
      (id === "new" ? "" : '<div class="card"><h2 style="margin-top:0">Quotes</h2>' + ((c.quotes || []).map(function (q) { return '<div><a href="#/quote/' + q.id + '">Q-' + q.id + "</a> · " + day(q.created_at) + " · " + pill(q.status) + "</div>"; }).join("") || '<p class="muted">None yet.</p>') +
        '<h2>Invoices</h2>' + ((c.invoices || []).map(function (i) { return '<div><a href="#/invoice/' + i.id + '">#' + i.number + "</a> · " + day(i.issue_date) + " · " + money(totals(i.invoice_items || [], i.tax_rate).total) + " · " + pill(i.status) + "</div>"; }).join("") || '<p class="muted">None yet.</p>') + "</div>"));
    $("#sc").onclick = async function () {
      var row = {}; ["name", "company", "phone", "email", "address", "notes"].forEach(function (k) { row[k] = val("#c_" + k) || null; });
      if (!row.name) return flash("Add a name first.");
      try { var r = id === "new" ? await db.add("customers", row) : await db.upd("customers", id, row); location.hash = "#/customer/" + r.id; if (id !== "new") { await customerView(id); flash("Customer saved.", true); } } catch (e) { flash(e.message); }
    };
    if ($("#cq2")) $("#cq2").onclick = async function () { var q = await db.add("quotes", { source: "admin", status: "new", customer_id: Number(id) }); location.hash = "#/quote/" + q.id; };
    if ($("#dc")) $("#dc").onclick = async function () { if (!confirm("Delete " + c.name + "? Their quotes and invoices stay, without a customer.")) return; await db.del("customers", "id=eq." + id); location.hash = "#/customers"; };
  }

  // ---------- invoices ----------
  async function invoicesView() {
    loading("invoices");
    var is = await db.list("invoices", "select=*,customers(name),invoice_items(qty,unit_price)&order=number.desc");
    var unpaid = is.filter(function (i) { return i.status === "unpaid"; }).reduce(function (a, i) { return a + totals(i.invoice_items, i.tax_rate).total; }, 0);
    shell("invoices", '<div class="row"><h1>Invoices</h1><span class="sp"></span><span class="muted">Unpaid: <b>' + money(unpaid) + '</b></span><button class="btn" id="ni">New invoice</button></div><div class="card">' +
      (is.length ? '<table><thead><tr><th>Invoice</th><th>Date</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>' + is.map(function (i) {
        return '<tr class="click" data-id="' + i.id + '"><td>#' + i.number + "</td><td>" + day(i.issue_date) + "</td><td>" + esc(i.customers && i.customers.name) + "</td><td>" + money(totals(i.invoice_items, i.tax_rate).total) + "</td><td>" + pill(i.status) + "</td></tr>";
      }).join("") + "</tbody></table>" : '<p class="muted">No invoices yet. Make one from an approved quote, or tap New invoice.</p>') + "</div>");
    $("#ni").onclick = async function () { var i = await db.add("invoices", { issue_date: today() }); location.hash = "#/invoice/" + i.id; };
    $$("tr.click").forEach(function (r) { r.onclick = function () { location.hash = "#/invoice/" + r.dataset.id; }; });
  }
  async function invoiceView(id) {
    loading("invoices");
    var i = await db.get("invoices", id, "*,invoice_items(*),customers(*)");
    if (!i) return shell("invoices", "<p>Invoice not found.</p>");
    var items = (i.invoice_items || []).sort(function (a, b) { return a.sort - b.sort; });
    shell("invoices", '<div class="row noprint"><h1>Invoice #' + i.number + "</h1>" + pill(i.status) + '<span class="sp"></span><a href="#/invoices">← All invoices</a></div>' +
      '<div class="card noprint"><div class="grid"><label>Customer<select id="cust">' + (await customerOptions(i.customer_id)) + '</select></label><label>Status<select id="st">' +
      ["unpaid", "paid", "void"].map(function (s) { return '<option value="' + s + '"' + (i.status === s ? " selected" : "") + ">" + s[0].toUpperCase() + s.slice(1) + "</option>"; }).join("") +
      '</select></label><label>Invoice date<input id="idt" type="date" value="' + esc(i.issue_date) + '"></label><label>Due date<input id="ddt" type="date" value="' + esc(i.due_date) + '"></label>' +
      '<label>Paid on<input id="pdt" type="date" value="' + esc(i.paid_on) + '"></label><label>Tax %<input id="tax" type="number" step="0.001" value="' + esc(i.tax_rate) + '"></label></div>' +
      "<h2>Items</h2>" + itemsTable(items.length ? items : [{}]) + '<p class="tot" id="tots"></p><label>Note on the invoice<textarea id="notes">' + esc(i.notes) + "</textarea></label><br>" +
      '<div class="row"><button class="btn" id="sv">Save invoice</button><button class="btn coral" id="pr">Print or save PDF</button><span class="sp"></span><button class="btn red" id="di">Delete</button></div></div>' +
      '<div class="inv" id="paper" style="display:none"></div>');
    wireItems();
    $("#st").onchange = function () { if (this.value === "paid" && !val("#pdt")) $("#pdt").value = today(); };
    async function store() {
      await db.upd("invoices", id, { customer_id: val("#cust") ? Number(val("#cust")) : null, status: val("#st"), issue_date: val("#idt") || today(), due_date: val("#ddt") || null, paid_on: val("#pdt") || null, tax_rate: Number(val("#tax")) || 0, notes: val("#notes") || null });
      await replaceItems("invoice_items", "invoice_id", id, readItems());
    }
    $("#sv").onclick = async function () { try { await store(); await invoiceView(id); flash("Invoice saved.", true); } catch (e) { flash(e.message); } };
    $("#pr").onclick = async function () {
      try { await store(); } catch (e) { return flash(e.message); }
      var x = await db.get("invoices", id, "*,invoice_items(*),customers(*)"); var it = (x.invoice_items || []).sort(function (a, b) { return a.sort - b.sort; }); var t = totals(it, x.tax_rate); var c = x.customers || {}; var B = C.business || {};
      var p = $("#paper");
      var dt = function (d) { if (!d) return ""; var x = new Date(d + "T12:00:00"); return (x.getMonth() + 1) + "/" + x.getDate() + "/" + x.getFullYear(); };
      p.innerHTML = '<h1 class="it">' + esc(B.name || "BE Creative") + " \u2013 Invoice " + x.number + "</h1>" +
        '<table class="meta"><tr><th>Bill to</th><td>' + esc(c.company || c.name || "") + (c.company && c.name ? "<br>" + esc(c.name) : "") + (c.address ? '<br><span style="white-space:pre-wrap">' + esc(c.address) + "</span>" : "") + "</td></tr>" +
        "<tr><th>Invoice date</th><td>" + dt(x.issue_date) + "</td></tr>" + (x.due_date ? "<tr><th>Due date</th><td>" + dt(x.due_date) + "</td></tr>" : "") +
        (x.status === "paid" ? '<tr><th>Paid</th><td><b style="color:#1f7a45">' + (x.paid_on ? dt(x.paid_on) : "Yes") + "</b></td></tr>" : "") + "</table>" +
        '<table class="lines"><thead><tr><th>Item</th><th class="r">Qty</th><th class="r">Price</th><th class="r">Amount</th></tr></thead><tbody>' +
        it.map(function (r) { return "<tr><td>" + esc(r.description) + '</td><td class="r">' + esc(r.qty) + '</td><td class="r">' + money(r.unit_price) + '</td><td class="r">' + money(r.qty * r.unit_price) + "</td></tr>"; }).join("") +
        (t.tax ? '<tr class="sub"><td>Subtotal</td><td></td><td></td><td class="r">' + money(t.sub) + '</td></tr><tr class="sub"><td>Tax (' + x.tax_rate + '%)</td><td></td><td></td><td class="r">' + money(t.tax) + "</td></tr>" : "") +
        '<tr class="due"><td>Total due</td><td></td><td></td><td class="r">' + money(t.total) + "</td></tr></tbody></table>" +
        (x.notes ? '<p style="white-space:pre-wrap">' + esc(x.notes) + "</p>" : "") +
        '<p class="from">' + esc(B.name) + " \u00b7 " + (B.lines || []).map(esc).join(" \u00b7 ") + "</p>";
      p.style.display = "block"; setTimeout(function () { window.print(); p.style.display = "none"; }, 300);
    };
    $("#di").onclick = async function () { if (!confirm("Delete invoice #" + i.number + "? This can't be undone.")) return; await db.del("invoices", "id=eq." + id); location.hash = "#/invoices"; };
  }

  // ---------- products ----------
  var P = null, pending = {}, dirty = false;
  function frameImage(file) {
    return new Promise(function (res, rej) {
      var img = new Image(); img.onload = function () {
        var W = 1000, c = document.createElement("canvas"); c.width = c.height = W; var g = c.getContext("2d");
        g.fillStyle = "#faf7f2"; g.fillRect(0, 0, W, W);
        var x0 = 40, y0 = 100, x1 = 900, y1 = 960, bw = 16, rad = 70, cx = x1 - 10, cy = y0 + 10;
        g.fillStyle = "#f6b942"; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 100, -Math.PI / 2, 0); g.closePath(); g.fill();
        g.strokeStyle = "#f47a5a"; [[-90, 22], [-45, 10], [0, 22]].forEach(function (a) { var r = a[0] * Math.PI / 180; g.lineWidth = a[1]; g.beginPath(); g.moveTo(cx + 36 * Math.cos(r), cy + 36 * Math.sin(r)); g.lineTo(cx + 108 * Math.cos(r), cy + 108 * Math.sin(r)); g.stroke(); });
        g.lineWidth = 14; g.beginPath(); g.arc(cx, cy, 33, -Math.PI / 2, 0); g.stroke();
        function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
        g.fillStyle = "#20b8b4"; rr(x0, y0, x1 - x0, y1 - y0, rad); g.fill();
        var D = x1 - x0 - 2 * bw; g.save(); rr(x0 + bw, y0 + bw, D, D, rad - bw); g.clip(); g.fillStyle = "#f8f6f1"; g.fillRect(x0 + bw, y0 + bw, D, D);
        var k = Math.min(D * 0.92 / img.width, D * 0.92 / img.height), w = img.width * k, h = img.height * k;
        g.drawImage(img, x0 + bw + (D - w) / 2, y0 + bw + (D - h) / 2, w, h); g.restore();
        function star(sx, sy, r) { g.fillStyle = "#f6b942"; g.beginPath(); for (var n = 0; n < 8; n++) { var rr2 = n % 2 ? r * 0.28 : r, a = Math.PI / 4 * n - Math.PI / 2; g.lineTo(sx + rr2 * Math.cos(a), sy + rr2 * Math.sin(a)); } g.closePath(); g.fill(); }
        star(800, 52, 34); star(735, 30, 17);
        function dot(x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); g.fill(); }
        dot(30, 56, 16, "#f47a5a"); dot(960, 215, 15, "#20b8b4"); dot(961, 911, 11, "#f47a5a");
        res(c.toDataURL("image/jpeg", 0.86));
      }; img.onerror = rej; img.src = URL.createObjectURL(file);
    });
  }
  function src(p) { return pending[p] || ("../" + p); }
  async function loadProducts() { var r = await fetch("../data/products.json?x=" + Date.now(), { cache: "no-store" }); P = await r.json(); pending = {}; dirty = false; }
  async function productsView() {
    loading("products");
    if (!P) await loadProducts();
    shell("products", '<div class="row"><h1>Products</h1><span class="sp"></span>' + (dirty ? '<span class="muted">You have changes that aren\'t on the website yet.</span>' : "") +
      '<button class="btn ghost" id="np">New listing</button><button class="btn coral" id="pub"' + (dirty ? "" : " disabled") + ">Put changes on the website</button></div>" +
      P.categories.map(function (c) {
        var its = P.items.filter(function (i) { return i.cat === c.slug; });
        return '<div class="card"><h2 style="margin-top:0">' + esc(c.name) + '</h2><div class="plist">' + its.map(function (i) {
          return '<div class="p" data-n="' + esc(i.num) + '"><img src="' + esc(src(i.main)) + '" alt=""><div><b>#' + esc(i.num) + "</b> " + esc(i.caption) + "</div></div>";
        }).join("") + (its.length ? "" : '<p class="muted">No listings.</p>') + "</div></div>";
      }).join(""));
    $$(".p").forEach(function (e) { e.onclick = function () { location.hash = "#/product/" + e.dataset.n; }; });
    $("#np").onclick = function () { location.hash = "#/product/new"; };
    $("#pub").onclick = publish;
  }
  async function publish() {
    var b = $("#pub"); b.disabled = true; b.textContent = "Saving…";
    try {
      var used = JSON.stringify(P), images = Object.keys(pending).filter(function (k) { return used.indexOf(k) >= 0; }).map(function (k) { return { path: k, data: pending[k].split(",")[1] }; });
      var r = await fetch(URL_ + "/functions/v1/save-products", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + (await token()), "Content-Type": "application/json" }, body: JSON.stringify({ products: P, images: images }) });
      var j = await r.json().catch(function () { return {}; });
      if (!r.ok) throw new Error(j.error || "Saving failed");
      dirty = false; await productsView(); flash("Saved. The website shows the changes in about a minute.", true);
    } catch (e) { b.disabled = false; b.textContent = "Put changes on the website"; flash(e.message); }
  }
  function newPath() { return "images/up-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6) + ".jpg"; }
  async function productView(num) {
    loading("products");
    if (!P) await loadProducts();
    var isNew = num === "new";
    var it = isNew ? { num: "", cat: P.categories[0].slug, caption: "", alt: "", main: "", more: [], sizes: [] } : JSON.parse(JSON.stringify(P.items.find(function (i) { return i.num === num; }) || null));
    if (!it) return shell("products", "<p>Listing not found.</p>");
    function render() {
      shell("products", '<div class="row"><h1>' + (isNew ? "New listing" : "Listing #" + esc(it.num)) + '</h1><span class="sp"></span><a href="#/products">← All products</a></div><div class="card"><div class="grid">' +
        '<label>Number<input id="pn" value="' + esc(it.num) + '" placeholder="For example 404"></label><label>Product group<select id="pc">' +
        P.categories.map(function (c) { return '<option value="' + c.slug + '"' + (c.slug === it.cat ? " selected" : "") + ">" + esc(c.name) + "</option>"; }).join("") + '</select></label></div><br>' +
        '<label>Caption (shown under the picture)<input id="pt" value="' + esc(it.caption) + '"></label><br><label>Picture description (read out to blind visitors)<input id="pa" value="' + esc(it.alt) + '"></label>' +
        '<h2>Main picture</h2><div class="thumbs">' + (it.main ? '<figure><img src="' + esc(src(it.main)) + '" alt=""></figure>' : "") + '</div><label class="btn ghost" style="display:inline-block;margin-top:8px">' + (it.main ? "Replace main picture" : "Add main picture") + '<input type="file" accept="image/*" id="fm" hidden></label>' +
        '<h2>See more pictures</h2><div class="thumbs">' + (it.more || []).map(function (m, k) {
          return '<figure><img src="' + esc(m.s ? src(m.s) : src(m.p || m.f || "")) + '" alt=""><figcaption>' + (m.v ? "Video" : "Picture " + (k + 2)) + '<button type="button" class="btn ghost rmm" data-k="' + k + '">Remove</button></figcaption></figure>';
        }).join("") + '</div><label class="btn ghost" style="display:inline-block;margin-top:8px">Add pictures<input type="file" accept="image/*" multiple id="fx" hidden></label>' +
        ((it.sizes || []).length ? '<p class="muted">This listing has size buttons (' + it.sizes.map(function (s) { return esc(s.label); }).join(", ") + "). Ask Claude to change them.</p>" : "") +
        '<p class="muted">New pictures get the BE Creative frame by themselves. Use a clean product picture on a plain background for the main one.</p>' +
        '<div class="row"><button class="btn" id="ok">Done</button><span class="sp"></span>' + (isNew ? "" : '<button class="btn red" id="del">Remove listing</button>') + "</div></div>");
      $("#fm").onchange = async function () { var f = this.files[0]; if (!f) return; var p = newPath(); pending[p] = await frameImage(f); it.main = p; keep(); render(); };
      $("#fx").onchange = async function () { var fs = Array.prototype.slice.call(this.files); for (var n = 0; n < fs.length; n++) { var p = newPath(); pending[p] = await frameImage(fs[n]); it.more.push({ s: p }); } keep(); render(); };
      $$(".rmm").forEach(function (b) { b.onclick = function () { keep(); it.more.splice(Number(b.dataset.k), 1); render(); }; });
      $("#ok").onclick = function () {
        keep();
        if (!/^\d{3,4}$/.test(it.num)) return flash("Give it a number, like 404.");
        if (!it.main) return flash("Add a main picture first.");
        if (!it.caption) return flash("Add a caption.");
        var clash = P.items.find(function (x) { return x.num === it.num; });
        if (clash && (isNew || it.num !== num)) return flash("Number #" + it.num + " is already used.");
        if (isNew) P.items.push(it); else P.items[P.items.findIndex(function (x) { return x.num === num; })] = it;
        P.items.sort(function (a, b) { return Number(a.num) - Number(b.num); });
        dirty = true; location.hash = "#/products";
      };
      if ($("#del")) $("#del").onclick = function () { if (!confirm("Remove listing #" + num + " from the website?")) return; P.items = P.items.filter(function (x) { return x.num !== num; }); dirty = true; location.hash = "#/products"; };
    }
    function keep() { it.num = val("#pn"); it.cat = val("#pc"); it.caption = val("#pt"); it.alt = val("#pa"); }
    render();
  }

  // ---------- sign-ups (emails from "Be the first to know") ----------
  async function signupsView() {
    var rs = await db.list("signups", "select=*&order=id.desc");
    shell("signups", '<div class="row"><h1>Sign-ups</h1><span class="sp"></span><span class="muted">' + rs.length + ' emails</span></div>' +
      '<div class="card"><p class="muted" style="margin-top:0">People who asked to hear about new products.</p>' +
      (rs.length ? '<table><tr><th>Email</th><th>Signed up</th><th></th></tr>' + rs.map(function (r) {
        return "<tr><td>" + esc(r.email) + "</td><td>" + esc(new Date(r.created_at).toLocaleDateString("en-US")) + '</td><td><button class="btn ghost del" data-id="' + r.id + '">Remove</button></td></tr>';
      }).join("") + "</table>" : "<p>No sign-ups yet.</p>") + "</div>");
    document.querySelectorAll(".del").forEach(function (b) { b.onclick = async function () { if (!confirm("Remove this email from the list?")) return; await db.del("signups", "id=eq." + b.dataset.id); route(); }; });
  }
  // ---------- router ----------
  async function route() {
    if (!S) return loginView();
    var h = (location.hash || "#/quotes").slice(2).split("/");
    try {
      if (h[0] === "quote" && h[1]) return await quoteView(h[1]);
      if (h[0] === "customers") return await customersView();
      if (h[0] === "customer" && h[1]) return await customerView(h[1]);
      if (h[0] === "invoices") return await invoicesView();
      if (h[0] === "invoice" && h[1]) return await invoiceView(h[1]);
      if (h[0] === "signups") return await signupsView();
      if (h[0] === "products") return await productsView();
      if (h[0] === "product" && h[1]) return await productView(h[1]);
      return await quotesView();
    } catch (e) { if (S) { shell("", ""); flash(e.message); } }
  }
  window.addEventListener("hashchange", route);
  window.addEventListener("beforeunload", function (e) { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
  route();
})();
