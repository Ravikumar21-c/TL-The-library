(async () => {
  const url = "https://www.gstatic.com/firebasejs/13.4.0/firebase-";
  const $ = id => document.getElementById(id);
  let sayTimer;
  const say = (text, keep) => {
    $("status").textContent = text;
    clearTimeout(sayTimer);
    if (!keep) sayTimer = setTimeout(() => $("status").textContent = "", 5000);
  };
  $("loginForm").onsubmit = e => e.preventDefault();
  if (firebaseConfig.apiKey === "PASTE_HERE") return say("First paste your Firebase config into firebase-config.js", true);

  const { initializeApp } = await import(url + "app.js");
  const { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } = await import(url + "auth.js");
  const { getFirestore, collection, doc, onSnapshot, setDoc, arrayUnion, arrayRemove, writeBatch } = await import(url + "firestore.js");
  const app = initializeApp(firebaseConfig), auth = getAuth(app), db = getFirestore(app);
  const settings = doc(db, "settings", "library");

  // same time slots and hours as the main page (script.js)
  const slotHours = {
    "Early Morning": [6, 9], "Morning": [8, 12], "Afternoon": [12, 16],
    "Evening": [16, 20], "Full Day": [8, 20], "Daily": [6, 20]
  };
  let booked = {}, list = [...books], seats = 20, number = "917004495145";
  let editing = null, ready = false, stopSeats = null, stopSettings = null;

  const has = (slot, seat) => (booked[slot] || []).includes(seat);
  const seatNames = () => Array.from({ length: seats }, (_, i) => "S" + (i + 1));
  // the slot (other than this one) that makes a seat unavailable
  const clash = (slot, seat) => Object.keys(slotHours).find(other => other !== slot && has(other, seat) &&
    slotHours[other][0] < slotHours[slot][1] && slotHours[slot][0] < slotHours[other][1]);

  async function save(data, done) {
    if (!ready) { say("Still loading, try again in a moment."); return false; }
    try { await setDoc(settings, data, { merge: true }); say(done); return true; }
    catch (e) { say("Not saved: " + e.code); return false; }
  }

  /* ---------- pages ---------- */
  function showPage(id) {
    document.querySelectorAll("main section").forEach(s => s.hidden = s.id !== id);
    document.querySelectorAll("nav button").forEach(b => b.classList.toggle("active", b.dataset.page === id));
  }
  document.querySelectorAll("nav button").forEach(b => b.onclick = () => showPage(b.dataset.page));
  showPage("dashboard");

  /* ---------- seats ---------- */
  async function toggleSeat(seat) {
    const slot = $("slot").value, taken = has(slot, seat);
    if (!taken && slot !== "Blocked") {
      if (has("Blocked", seat)) return say(seat + " is blocked. Choose Block seat (all times) to unblock it.");
      const other = clash(slot, seat);
      if (other) return say(`${seat} is already booked for ${other}, which overlaps ${slot}.`);
    }
    try {
      await setDoc(doc(db, "seats", slot), { list: taken ? arrayRemove(seat) : arrayUnion(seat) }, { merge: true });
      say(`${seat} ${taken ? "freed" : "booked"}${slot === "Blocked" ? " (all times)" : " for " + slot}.`);
    } catch (e) { say("Not saved: " + e.code); }
  }

  function drawSeats() {
    const slot = $("slot").value;
    if ($("adminSeats").children.length !== seats) {
      $("adminSeats").replaceChildren(...seatNames().map(name => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = name;
        b.onclick = () => toggleSeat(name);
        return b;
      }));
    }
    [...$("adminSeats").children].forEach(b => {
      const seat = b.textContent;
      let state = "", title = "Free";
      if (has("Blocked", seat)) [state, title] = ["blocked", "Blocked"];
      else if (slot !== "Blocked" && has(slot, seat)) [state, title] = ["booked", "Booked"];
      else if (slot !== "Blocked" && clash(slot, seat)) [state, title] = ["busy", "Booked for " + clash(slot, seat)];
      b.className = "seat " + state;
      b.title = title;
    });
  }

  function drawStats() {
    const names = seatNames(), blocked = names.filter(s => has("Blocked", s));
    $("sTotal").textContent = seats;
    $("sBlocked").textContent = blocked.length;
    $("sFree").textContent = names.filter(s => !has("Blocked", s) && !Object.keys(slotHours).some(k => has(k, s))).length;
    $("sBooks").textContent = list.length;
    $("occupancy").replaceChildren(...Object.keys(slotHours).map(slot => {
      const used = names.filter(s => has("Blocked", s) || has(slot, s) || clash(slot, s)).length;
      const row = document.createElement("p"), label = document.createElement("span"),
        track = document.createElement("div"), fill = document.createElement("i"), count = document.createElement("span");
      row.className = "occ";
      label.textContent = slot;
      fill.style.width = used / seats * 100 + "%";
      count.textContent = `${used} / ${seats}`;
      track.append(fill);
      row.append(label, track, count);
      return row;
    }));
  }

  $("slot").onchange = drawSeats;
  $("addSeat").onclick = () => {
    if (seats >= 200) return say("200 seats is the maximum.");
    save({ seatCount: seats + 1 }, `Seat S${seats + 1} added.`);
  };
  $("removeSeat").onclick = async () => {
    if (!ready) return say("Still loading, try again in a moment.");
    if (seats <= 1) return say("At least 1 seat is needed.");
    const seat = "S" + seats;
    const used = Object.keys(booked).filter(slot => has(slot, seat));
    if (!confirm(used.length ? `${seat} is booked or blocked (${used.join(", ")}). Remove it and clear these?` : `Remove seat ${seat}?`)) return;
    try {
      // clear its bookings too, so they do not come back if the seat is added again
      const batch = writeBatch(db);
      used.forEach(slot => batch.set(doc(db, "seats", slot), { list: arrayRemove(seat) }, { merge: true }));
      batch.set(settings, { seatCount: seats - 1 }, { merge: true });
      await batch.commit();
      say(`Seat ${seat} removed.`);
    } catch (e) { say("Not saved: " + e.code); }
  };

  /* ---------- books ---------- */
  const fields = ["bName", "bAuthor", "bLib", "bHome", "bBuy"], keys = ["name", "author", "libraryRent", "homeRent", "buy"];
  const same = (a, b) => keys.every(k => a[k] === b[k]);

  function clearForm() {
    $("bookForm").reset();
    editing = null;
    $("formTitle").textContent = "Add a new book";
    $("saveBook").textContent = "Add book";
    $("cancelEdit").hidden = true;
  }

  function drawBooks() {
    const q = $("findBook").value.toLowerCase();
    const rows = list.filter(b => `${b.name} ${b.author}`.toLowerCase().includes(q)).map(book => {
      const row = document.createElement("tr");
      [book.name, book.author, "₹" + book.libraryRent, "₹" + book.homeRent, "₹" + book.buy]
        .forEach(text => row.insertCell().textContent = text);
      const edit = document.createElement("button"), del = document.createElement("button");
      edit.type = del.type = "button";
      edit.className = "btn small";
      del.className = "btn small danger";
      edit.textContent = "Edit";
      del.textContent = "Remove";
      edit.onclick = () => {
        fields.forEach((f, k) => $(f).value = book[keys[k]]);
        editing = book;
        $("formTitle").textContent = "Edit book";
        $("saveBook").textContent = "Update book";
        $("cancelEdit").hidden = false;
        $("bookForm").scrollIntoView({ behavior: "smooth" });
      };
      del.onclick = async () => {
        if (!confirm(`Remove "${book.name}"?`)) return;
        if (await save({ books: list.filter(b => b !== book) }, "Book removed.")) clearForm();
      };
      row.insertCell().append(edit, del);
      return row;
    });
    if (!rows.length) {
      const row = document.createElement("tr"), cell = row.insertCell();
      cell.colSpan = 6;
      cell.textContent = "No books found.";
      rows.push(row);
    }
    $("adminBooks").replaceChildren(...rows);
  }

  $("findBook").oninput = drawBooks;
  $("cancelEdit").onclick = clearForm;
  $("bookForm").onsubmit = async e => {
    e.preventDefault();
    const values = fields.map(f => $(f).value.trim());
    if (values.some(v => !v)) return say("Fill all five book fields.");
    const book = Object.fromEntries(keys.map((k, n) => [k, n < 2 ? values[n] : Number(values[n])]));
    const next = [...list];
    if (!editing) next.push(book);
    else {
      const at = list.findIndex(b => same(b, editing));
      if (at < 0) return say("This book was changed or removed elsewhere. Press Cancel and try again.");
      next[at] = book;
    }
    if (await save({ books: next }, editing ? "Book updated." : "Book added.")) clearForm();
  };

  /* ---------- settings and login ---------- */
  $("settingsForm").onsubmit = e => {
    e.preventDefault();
    const count = Number($("seatCount").value), num = $("phone").value.replace(/\D/g, "");
    if (!Number.isInteger(count) || count < 1 || count > 200) return say("Seats must be 1 to 200.");
    if (num.length !== 12 || !num.startsWith("91")) return say("Enter 91 followed by the 10 digit number.");
    save({ seatCount: count, phone: num }, "Settings saved.");
  };
  $("openChat").onclick = () => window.open("https://wa.me/" + number);

  $("loginForm").onsubmit = async e => {
    e.preventDefault();
    say("Logging in...", true);
    try { await signInWithEmailAndPassword(auth, $("email").value.trim(), $("password").value); $("password").value = ""; }
    catch (err) { say("Login failed: " + err.code); }
  };
  $("logoutBtn").onclick = () => signOut(auth);

  onAuthStateChanged(auth, user => {
    $("loginBox").hidden = !!user;
    $("panel").hidden = !user;
    $("who").textContent = user ? user.email : "";
    say("");
    if (stopSeats) stopSeats();
    if (stopSettings) stopSettings();
    stopSeats = stopSettings = null;
    ready = false;
    if (!user) return;
    stopSettings = onSnapshot(settings, snap => {
      const d = snap.data() || {};
      list = d.books || [...books];
      number = d.phone || number;
      seats = d.seatCount || 20;
      ready = true;
      $("seatCount").value = seats;
      $("phone").value = number;
      drawSeats(); drawStats(); drawBooks();
    }, e => say("Cannot read settings: " + e.code, true));
    stopSeats = onSnapshot(collection(db, "seats"), snap => {
      booked = {};
      snap.forEach(d => booked[d.id] = d.data().list || []);
      drawSeats(); drawStats();
    }, e => say("Cannot read seats: " + e.code, true));
  });
})();
