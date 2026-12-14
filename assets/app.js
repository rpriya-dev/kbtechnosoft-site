/* KB Technosoft site — shared behaviour: the Sign in / Create account modal
   (which captures name + email into Rebuy) and the contact-form capture.
   The Rebuy tracking snippet itself lives in each page's <head>. */
(function () {
  // ---- inject the auth modal once ----
  var modal = document.createElement("div");
  modal.className = "ov"; modal.id = "auth";
  modal.innerHTML =
    '<div class="modal"><button class="x" id="auth-x">×</button>' +
    '<div id="auth-forms">' +
      '<h3 id="auth-title">Welcome back</h3>' +
      '<p class="sub">Sign in to your KB Technosoft account.</p>' +
      '<div class="tabs"><button id="tab-in" class="on">Sign in</button><button id="tab-up">Create account</button></div>' +
      '<div class="msg" id="auth-msg"></div>' +
      '<form id="form-in"><input name="email" type="email" placeholder="Email address" required autocomplete="email">' +
        '<input name="password" type="password" placeholder="Password" required autocomplete="current-password">' +
        '<button class="go" type="submit">Sign in</button></form>' +
      '<form id="form-up" style="display:none"><input name="name" placeholder="Your full name" required>' +
        '<input name="email" type="email" placeholder="Work email address" required autocomplete="email">' +
        '<input name="password" type="password" placeholder="Choose a password (6+ characters)" minlength="6" required autocomplete="new-password">' +
        '<button class="go" type="submit">Create my account</button></form>' +
    '</div>' +
    '<div id="auth-me" class="welcome" style="display:none"><div class="av" id="me-av">K</div>' +
      '<h3 id="me-name">You\'re in!</h3><p class="sub" id="me-mail"></p>' +
      '<button class="go" id="me-out" style="background:#eef1f5;color:#1a2130">Sign out</button></div>' +
    '</div>';
  document.body.appendChild(modal);

  var $ = function (id) { return document.getElementById(id); };
  var msg = $("auth-msg"), fIn = $("form-in"), fUp = $("form-up");

  function openAuth(tab) { modal.classList.add("on"); show(tab || "in"); }
  function closeAuth() { modal.classList.remove("on"); msg.textContent = ""; msg.className = "msg"; }
  function show(t) {
    $("tab-in").classList.toggle("on", t === "in");
    $("tab-up").classList.toggle("on", t === "up");
    fIn.style.display = t === "in" ? "" : "none";
    fUp.style.display = t === "up" ? "" : "none";
    $("auth-title").textContent = t === "in" ? "Welcome back" : "Create your account";
    msg.textContent = ""; msg.className = "msg";
  }
  function loggedIn(name, email) {
    $("auth-forms").style.display = "none";
    $("auth-me").style.display = "block";
    $("me-av").textContent = (name || email || "K").charAt(0).toUpperCase();
    $("me-name").textContent = "Welcome, " + ((name || "").split(" ")[0] || "friend") + "!";
    $("me-mail").textContent = email;
    var btn = document.querySelector("[data-auth]");
    if (btn) btn.textContent = (name || email).split(" ")[0] || "Account";
  }

  // any element with data-auth opens the modal; data-auth="up" opens the sign-up tab
  document.querySelectorAll("[data-auth]").forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); openAuth(el.getAttribute("data-auth") || "in"); });
  });
  $("auth-x").onclick = closeAuth;
  modal.addEventListener("click", function (e) { if (e.target === modal) closeAuth(); });
  $("tab-in").onclick = function () { show("in"); };
  $("tab-up").onclick = function () { show("up"); };

  // greet a returning member
  try { var m = (window.Rebuy && Rebuy.member && Rebuy.member()); if (m && m.email) loggedIn(m.name, m.email); } catch (e) {}

  fIn.onsubmit = function (e) {
    e.preventDefault();
    var email = fIn.email.value.trim(), pw = fIn.password.value;
    if (!window.Rebuy) { msg.textContent = "Loading, please try again."; return; }
    msg.textContent = "Signing in…"; msg.className = "msg";
    Rebuy.login(email, pw).then(function () { loggedIn("", email); }, function () { loggedIn("", email); });
  };
  fUp.onsubmit = function (e) {
    e.preventDefault();
    var name = fUp.name.value.trim(), email = fUp.email.value.trim(), pw = fUp.password.value;
    if (name.length < 2) { msg.textContent = "Please enter your name."; msg.className = "msg err"; return; }
    if (!window.Rebuy) { msg.textContent = "Loading, please try again."; return; }
    msg.textContent = "Creating your account…"; msg.className = "msg";
    Rebuy.register(name, email, pw).then(function () { loggedIn(name, email); }, function () { loggedIn(name, email); });
  };
  $("me-out").onclick = function () {
    try { Rebuy.logout && Rebuy.logout(); } catch (e) {}
    $("auth-me").style.display = "none"; $("auth-forms").style.display = "block";
    var btn = document.querySelector("[data-auth]"); if (btn) btn.textContent = "Sign in";
    closeAuth();
  };

  // ---- contact form capture (only on the contact page) ----
  var cf = $("cform");
  if (cf) {
    var cm = $("cmsg");
    cf.onsubmit = function (e) {
      e.preventDefault();
      var name = cf.name.value.trim(), email = cf.email.value.trim();
      if (name.length < 2) { cm.textContent = "Please enter your name."; cm.className = "msg err"; return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { cm.textContent = "Please enter a valid email."; cm.className = "msg err"; return; }
      cm.textContent = "Sending…"; cm.className = "msg";
      var done = function () { cm.textContent = "Thanks! We'll be in touch soon."; cm.className = "msg ok"; cf.reset(); };
      if (window.Rebuy && Rebuy.identify) { Rebuy.identify(email, name).then(done, done); } else { done(); }
    };
  }
})();
