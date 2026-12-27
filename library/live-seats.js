(async () => {
    // live booked seats from the admin page
    if (firebaseConfig.apiKey !== "PASTE_HERE") {
        const url = "https://www.gstatic.com/firebasejs/13.4.0/firebase-";
        const { initializeApp } = await import(url + "app.js");
        const { getFirestore, collection, doc, onSnapshot } = await import(url + "firestore.js");
        const db = getFirestore(initializeApp(firebaseConfig));
        let seats = 20;
        onSnapshot(doc(db, "settings", "library"), snap => {
            const d = snap.data() || {};
            if (d.books) { books.length = 0; books.push(...d.books); selectedBook = null; updateBookPrice(); searchBooks(); }
            if (d.seatCount && d.seatCount !== seats) { seats = d.seatCount; makeSeats(seats); updateSeats(); }
            if (d.phone) {
                phone = d.phone;
                const link = document.querySelector('.footer a[href*="wa.me"]');
                link.href = "https://wa.me/" + phone;
                link.textContent = "+" + phone;
            }
        });
        onSnapshot(collection(db, "seats"), snap => {
            Object.keys(bookedSeats).forEach(slot => bookedSeats[slot] = []);
            snap.forEach(d => bookedSeats[d.id] = d.data().list || []);
            updateSeats();
        });
    }
})();
