<div align="center">

<img src="https://lnk.ink/TLlibrarylogo" alt="TL Library Logo" width="150">

# 📚 THE TL LIBRARY 📚

### 🕹️ Explore. Learn. Succeed. 🕹️

![HTML5](https://img.shields.io/badge/HTML5-9b1e32?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-241437?style=for-the-badge&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ffc83d?style=for-the-badge&logo=javascript&logoColor=black)
![Firebase](https://img.shields.io/badge/Firebase-e8650a?style=for-the-badge&logo=firebase&logoColor=white)
![WhatsApp](https://img.shields.io/badge/WhatsApp-2fbf5b?style=for-the-badge&logo=whatsapp&logoColor=white)

[![Play](https://img.shields.io/badge/▶_PRESS_START-OPEN_LIBRARY-2fbf5b?style=for-the-badge)](https://ravikumar21-c.github.io/TL-The-library/)
[![Admin](https://img.shields.io/badge/🔐_ADMIN-CONTROL_ROOM-9b1e32?style=for-the-badge)](https://ravikumar21-c.github.io/TL-The-library/admin.html)

</div>

```text
╔══════════════════════════════════════════════════════╗
║  PLAYER 1: STUDENT          MISSION: STUDY IN PEACE  ║
║  🪑 SEATS: 20     📚 BOOKS: 11     ⏰ 06:00 - 20:00  ║
╚══════════════════════════════════════════════════════╝
```

---

## 🎮 About

**TL The Library** is a study library website where students pick a seat, choose a time slot and send their booking on **WhatsApp**. The owner manages seats and books from a separate **admin panel**, and Firebase updates the website live.

---

## ✨ Features

| 🧑‍🎓 Student Page | 🛠️ Admin Panel |
|---|---|
| 🎟️ Book a seat by time slot | 📊 Dashboard with seat usage |
| 🟢 Live seat availability | 🪑 Add, remove, book and block seats |
| 🔍 Search books or authors | 📚 Add, edit and remove books |
| 🛒 Rent or buy books | ⚙️ Change seat count and WhatsApp number |
| 🤖 Library Helper chat | 🔐 Email and password login |

---

## 🛠️ Admin Panel (Control Room)

[![Open Admin](https://img.shields.io/badge/🔐_OPEN-ADMIN_PANEL-9b1e32?style=for-the-badge)](https://ravikumar21-c.github.io/TL-The-library/admin.html)

```text
╔══════════════════════════════════════════════════════╗
║  PLAYER 2: ADMIN          MISSION: RUN THE LIBRARY   ║
║  📊 DASHBOARD   🪑 SEATS   📚 BOOKS   ⚙️ SETTINGS   ║
╚══════════════════════════════════════════════════════╝
```

### 🧭 Menu

| Screen | What you can do |
|---|---|
| 📊 **Dashboard** | See total seats, free seats, blocked seats, books and seats taken in each time slot |
| 🪑 **Seats** | Add a seat, remove the last seat, book, free or block a seat |
| 📚 **Books** | Add, edit, remove and search books with rent and buy prices |
| ⚙️ **Settings** | Change the number of seats and the WhatsApp number |

### 🗺️ Admin Map

```mermaid
flowchart TD
    L([🔐 Login]) --> D[📊 Dashboard]
    D --> S[🪑 Seats]
    D --> B[📚 Books]
    D --> T[⚙️ Settings]
    S --> S1[Add or remove seat]
    S --> S2[Book, free or block]
    B --> B1[Add, edit or remove]
    T --> T1[Seat count and WhatsApp]
```

### 🎨 Seat Colours

| Colour | Meaning |
|---|---|
| 🟩 Green | Free |
| 🟥 Red | Booked in this slot |
| 🟨 Yellow | Taken by an overlapping time slot |
| ⬛ Grey | Blocked for all times |

### 🔄 Seat Status

```mermaid
stateDiagram-v2
    [*] --> Free
    Free --> Booked: Admin books
    Booked --> Free: Admin frees
    Free --> Blocked: Admin blocks
    Blocked --> Free: Admin unblocks
```

---

## ⏰ Time Slots

```mermaid
gantt
    title Daily Time Slots
    dateFormat HH:mm
    axisFormat %H:%M
    section Free
    Early Morning      :06:00, 3h
    section Monthly
    Morning            :08:00, 4h
    Afternoon          :12:00, 4h
    Evening            :16:00, 4h
    Full Day           :08:00, 12h
```

| Slot | Time | Fee |
|---|---|---|
| 🌅 Early Morning | 06:00 – 09:00 | **FREE** |
| ☀️ Morning | 08:00 – 12:00 | ₹400 / month |
| 🌤️ Afternoon | 12:00 – 16:00 | ₹400 / month |
| 🌆 Evening | 16:00 – 20:00 | ₹400 / month |
| 🏆 Full Day | 08:00 – 20:00 | ₹1000 / month |
| 🎫 Daily Pass | One day | ₹100 |

---

## 📊 Fee Chart

```mermaid
xychart-beta
    title "Monthly Seat Fee in Rupees"
    x-axis ["Early", "Morning", "Afternoon", "Evening", "Full Day"]
    y-axis "Rupees" 0 --> 1100
    bar [0, 400, 400, 400, 1000]
```

## 📚 Book Collection

Books by buying price (starting list):

```mermaid
pie showData
    title 11 Books
    "Under ₹300" : 3
    "₹300 to ₹499" : 4
    "₹500 and above" : 4
```

---

## 🗺️ How Booking Works

```mermaid
flowchart LR
    A([🎮 Start]) --> B[Enter name]
    B --> C[Pick time slot]
    C --> D{Seat free?}
    D -- No --> C
    D -- Yes --> E[Select seat]
    E --> F[📲 Send on WhatsApp]
    F --> G([🏆 Library confirms])
```

## 🔄 How Live Updates Work

```mermaid
sequenceDiagram
    participant Admin as 🛠️ Admin Panel
    participant DB as 🔥 Firebase
    participant Web as 🌐 Library Page
    Admin->>DB: Book seat or add book
    DB-->>Web: Send live update
    Web-->>Web: Refresh seats and books
```

---

## 🗂️ Project Files

```text
📦 TL-The-library
 ┣ 📜 index.html          → Main library page
 ┣ 🎨 style.css           → Retro pixel design
 ┣ ⚙️ script.js           → Booking, books and chat helper
 ┣ 📡 live-seats.js       → Live data from Firebase
 ┣ 🛠️ admin.html          → Admin panel
 ┣ 🎨 admin.css           → Admin design
 ┣ ⚙️ admin.js            → Admin functions
 ┣ 📚 books.js            → Starting book list
 ┗ 🔥 firebase-config.js  → Firebase connection
```

---

## 🚀 Run It Yourself

```bash
git clone https://github.com/Ravikumar21-c/TL-The-library.git
cd TL-The-library
```

Open the folder in **VS Code** and start `index.html` with the **Live Server** extension.

> 💡 To use your own data, create a Firebase project, add your config in `firebase-config.js`, turn on Email/Password login, and set Firestore rules so only your admin account can write.

---

## 🏛️ Facilities and Rules

| Facilities | Rules |
|---|---|
| 📶 High-speed Wi-Fi | 🤫 Please maintain silence |
| 💧 Cold drinking water | 📵 No phone calls in study area |
| 🤝 Friendly staff | 🧹 Keep your seat clean |
| 🔇 Quiet study zones | |

---

## 📞 Contact

- 📧 **Email:** tllibrary@gmail.com
- 💬 **WhatsApp:** [+91 70044 95145](https://wa.me/917004495145)

<div align="center">

```text
★ ★ ★   THANK YOU FOR PLAYING  •  HAPPY STUDYING   ★ ★ ★
```

**© 2026 THE TL LIBRARY** • Made by [Ravikumar21-c](https://github.com/Ravikumar21-c)

</div>
