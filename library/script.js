// 📚 BOOK CONTAINER (Easy to add more books)




let phone = "917004495145"; // 91 = India code, needed by wa.me
let selectedBook = null;
let selectedSeat = "";

const bookListDiv = document.getElementById("bookList");
// Booked seats come from Firebase. Change them on admin.html.
const bookedSeats = {
    "Early Morning": [], "Morning": [], "Afternoon": [],
    "Evening": [], "Full Day": [], "Daily": [], "Blocked": []
};
const slotHours = {
    "Early Morning": [6, 9], "Morning": [8, 12], "Afternoon": [12, 16],
    "Evening": [16, 20], "Full Day": [8, 20], "Daily": [6, 20], "Blocked": [0, 24]
};

// a seat is taken if it is booked in any slot with overlapping hours
function isBooked(seatNo, slot) {
    if (bookedSeats.Blocked.includes(seatNo)) return true;
    if (!slot) return false;
    const [start, end] = slotHours[slot];
    return Object.entries(bookedSeats).some(([other, seats]) =>
        seats.includes(seatNo) && slotHours[other][0] < end && start < slotHours[other][1]
    );
}

function updateSeats() {
    const slot = document.getElementById("timeSlot").value.split("|")[0];
    document.querySelectorAll(".seat").forEach(seat => {
        const taken = isBooked(seat.innerText, slot);
        seat.classList.toggle("booked", taken);
        seat.disabled = taken;
        seat.title = taken ? "Not available" : "Available";
        if (taken && seat.innerText === selectedSeat) {
            seat.classList.remove("selected");
            document.getElementById("details").innerText = `${selectedSeat} is not available at this time. Pick another seat.`;
            selectedSeat = "";
        }
    });
}

const seatsDiv = document.getElementById("seats");

// Create seats
function makeSeats(count) {
    seatsDiv.innerHTML = "";
    selectedSeat = "";
    for (let i = 1; i <= count; i++) {
        const seat = document.createElement("button");
        seat.type = "button";
        seat.className = "seat";
        seat.innerText = "S" + i;
        seat.onclick = () => selectSeat(seat.innerText, seat);
        seatsDiv.appendChild(seat);
    }
}
makeSeats(20);

function selectSeat(seatNo, el) {
    document.querySelectorAll(".seat").forEach(s => s.classList.remove("selected"));
    el.classList.add("selected");
    selectedSeat = seatNo;
    document.getElementById("details").innerText = `Seat ${seatNo} is yours. Now press Book.`;
}

function bookSeat() {
    const name = document.getElementById("name").value.trim();
    const slot = document.getElementById("timeSlot").value;

    if (!name || !slot || !selectedSeat) {
        alert("Please fill all details");
        return;
    }

    const [time, price] = slot.split("|");

    const msg = `
[TL LIBRARY] Seat Booking

Name: ${name}
Seat: ${selectedSeat}
Time Slot: ${time}
Charge: ${price === "0" ? "Free" : "₹" + price}
`;

    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`);
}


// SEND BOOK REQUEST
function sendBookRequest() {
    if (!selectedBook) {
        alert("Please select a book.");
        return;
    }

    const bookTypeElement = document.getElementById("bookType");
    const type = bookTypeElement.value;

    if (!type) {
        alert("Please select a rent/buy option.");
        return;
    }

    let priceLine = "";

    switch (type) {
        case "library":
            priceLine = `Library Rent: ₹${selectedBook.libraryRent} / day`;
            break;

        case "home":
            priceLine = `Home Rent: ₹${selectedBook.homeRent} / week`;
            break;

        case "buy":
            priceLine = `Buy Price: ₹${selectedBook.buy}`;
            break;

        default:
            alert("Invalid book option selected.");
            return;
    }

    const message = `
[TL LIBRARY] Book Request

Book: ${selectedBook.name}
Author: ${selectedBook.author}
Option: ${type.toUpperCase()}
${priceLine}
`;

    const whatsappURL =
        `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, "_blank");
}


function loadBooks(list = books) {
    bookListDiv.innerHTML = "";

    list.forEach((book) => {
        const div = document.createElement("div");
        div.className = book === selectedBook ? "book-item selected" : "book-item";

        div.innerHTML = `
            <b>${book.name}</b><br>
            <small>${book.author}</small>
        `;

        // Pass book and clicked element
        div.onclick = () => selectBook(book, div);

        bookListDiv.appendChild(div);
    });
}



// Select book

function selectBook(book, clickedElement) {
    selectedBook = book;

    document.querySelectorAll(".book-item").forEach(el => {
        el.classList.remove("selected");
    });

    if (clickedElement) {
        clickedElement.classList.add("selected");
    }

    updateBookPrice();
}



// Search book
function searchBooks() {
    const value = document.getElementById("searchBook").value.toLowerCase();

    const filtered = books.filter(book =>
        book.name.toLowerCase().includes(value) ||
        book.author.toLowerCase().includes(value)
    );

    loadBooks(filtered);
}

// Show price
function updateBookPrice() {
    const type = document.getElementById("bookType").value;
    const priceBox = document.getElementById("bookPrice");

    if (!selectedBook || !type) {
        priceBox.innerText = "";
        return;
    }

    if (type === "library")
        priceBox.innerText = `BOOK: Library Study Rent: ₹${selectedBook.libraryRent} / day`;

    if (type === "home")
        priceBox.innerText = `HOME: Home Rent: ₹${selectedBook.homeRent} / week`;

    if (type === "buy")
        priceBox.innerText = `BUY: Buy Price: ₹${selectedBook.buy}`;
}



// Library helper chatbot (rule based, works without internet AI)
const skipWords = ["for", "the", "and", "guide", "basic", "basics", "general", "studies", "complete", "advanced", "mastery", "beginners", "competitive", "exams"];

// true if two words differ by at most one letter
function isClose(a, b) {
    if (a === b) return true;
    if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (a[i] === b[i]) i++;
    const x = a.slice(i), y = b.slice(i);
    return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1);
}

let lastBooks = []; // remembered for follow-up questions

function findBooks(q) {
    if (q.includes("math")) q += " mathematics";
    if (/\bjs\b/.test(q) && !q.includes("node")) q += " javascript";
    const asked = q.split(/[^a-z]+/);
    return books.filter(b =>
        `${b.name} ${b.author}`.toLowerCase().split(/[^a-z]+/)
            .some(w => w.length > 2 && !skipWords.includes(w) && asked.some(a => isClose(a, w)))
    );
}

const priceText = b => `${b.name} (${b.author}): library ₹${b.libraryRent}/day, home ₹${b.homeRent}/week, buy ₹${b.buy}`;

function getAnswer(q) {
    const kind = /home/.test(q) ? "homeRent" : /library rent|per day|daily rent/.test(q) ? "libraryRent" : "buy";
    const label = { buy: "buy", homeRent: "home rent per week", libraryRent: "library rent per day" }[kind];
    const under = q.match(/(?:under|below|within)\D*(\d+)/);
    if (under) {
        lastBooks = books.filter(b => b[kind] <= Number(under[1]));
        return lastBooks.length
            ? `Up to ₹${under[1]} (${label}):\n` + lastBooks.map(b => `• ${b.name}: ₹${b[kind]}`).join("\n")
            : `No book is available up to ₹${under[1]} (${label}).`;
    }
    if (/cheap|lowest|sasta/.test(q)) {
        const low = Math.min(...books.map(b => b[kind]));
        lastBooks = books.filter(b => b[kind] === low);
        return `Lowest ${label}: ₹${low}\n` + lastBooks.map(b => "• " + b.name).join("\n");
    }
    if (/seat|bench/.test(q))
        return "Type your name, pick a time slot, tap a chair, then press Book via WhatsApp. The library confirms your seat there." +
            (selectedSeat ? ` You have picked ${selectedSeat}.` : "");
    const found = findBooks(q);
    if (found.length) {
        lastBooks = found;
        return found.map(priceText).join("\n");
    }
    if (lastBooks.length && /\b(it|its|that|buy|rent|home)\b/.test(q))
        return lastBooks.map(priceText).join("\n");
    if (/tim(e|ing)|open|close|hour|kab/.test(q))
        return "Open 6 AM to 8 PM.\nFree: 6–9 AM\nMorning: 8–12\nAfternoon: 12–4\nEvening: 4–8\nFull day: 8 AM–8 PM";
    if (/fee|charge|price|cost|kitna|month|daily|free/.test(q))
        return "Seat fees: 6–9 AM free, Morning, Afternoon or Evening ₹400/month, Full Day ₹1000/month, Daily Pass ₹100.\nFor a book price, type its name.";
    if (/all books|books|list/.test(q))
        return books.map(b => "• " + b.name).join("\n");
    if (/wifi|wi-fi|water|facilit/.test(q))
        return "We have high-speed Wi-Fi, drinking water, quiet study zones and friendly staff.";
    if (/rule|phone|silen/.test(q))
        return "Keep silence, no phone calls in the study area, and keep your seat clean.";
    if (/contact|whatsapp|number|email/.test(q))
        return `WhatsApp: +${phone}\n` + "Email: tllibrary@gmail.com";
    if (/\b(hi|hello|hey|namaste)\b/.test(q))
        return "Hello! What would you like to know?";
    if (/thank/.test(q)) return "You're welcome. Happy studying!";
    return "I don't know that one. Try a book name, fees or timings, or message us on WhatsApp.";
}

function addMessage(text, who) {
    const log = document.getElementById("chatLog");
    const p = document.createElement("p");
    p.className = "msg " + who;
    p.textContent = text;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
    return p;
}

function aiReply(preset) {
    const input = document.getElementById("aiInput");
    const question = (preset || input.value).trim();
    if (!question) return;
    addMessage(question, "user");
    if (!preset) input.value = "";
    const reply = getAnswer(question.toLowerCase());
    const bubble = addMessage("Typing...", "bot");
    setTimeout(() => {
        bubble.textContent = reply;
        bubble.parentElement.scrollTop = bubble.parentElement.scrollHeight;
    }, 500);
}

// Room lighting follows the chosen time slot
function changeRoom() {
    const slot = document.getElementById("timeSlot").value.split("|")[0];
    document.body.dataset.time = slot.replace(" ", "-").toLowerCase();
    updateSeats();
}

loadBooks(); // show all books when the page opens
