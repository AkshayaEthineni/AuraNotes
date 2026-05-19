# AuraNotes ✨

AuraNotes is a modern aesthetic productivity workspace built using **HTML, CSS, and JavaScript**.
It combines sticky reminders, notebook-style note-taking, and project planning into a clean and interactive browser-based application.

The project focuses on improving user experience through **LocalStorage persistence**, responsive UI design, and dynamic frontend interactions.

---

## 🌿 Features

### 📌 Sticky Task Workspace

* Create quick reminder tasks
* Set reminder times
* Alarm notifications for scheduled tasks
* Sticky-note inspired UI

### 📓 Notes Workspace

* Notebook-style writing interface
* Ideal for lecture notes, study materials, and documentation
* Clean ruled-paper effect

### 🎨 Project Board

* Organize project ideas and planning
* Create structured workflow notes
* Visual brainstorming section

### 💾 LocalStorage Persistence

* Saved data remains available after:

  * page refreshes
  * tab switching
  * browser restarts
* Uses JavaScript LocalStorage APIs for browser-side persistence

### 🔍 Search Functionality

* Real-time filtering of saved workspace items

### 📱 Responsive Design

* Optimized for:

  * desktop
  * tablet
  * mobile devices

---

## ⚙️ Technologies Used

* HTML5
* CSS3
* JavaScript (Vanilla JS)
* LocalStorage API
* Flexbox & CSS Grid

---

## 🧠 Core Concepts Explored

* Client-side state management
* Browser storage & persistence
* Dynamic DOM manipulation
* Interval-based reminder polling
* Responsive UI/UX design
* Interactive frontend workflows

---

## 🚀 How It Works

Normally, unsaved form data exists only temporarily in browser memory.
Refreshing the page or switching tabs can sometimes erase everything.

AuraNotes solves this by storing saved notes and reminders inside the browser using **LocalStorage**.

### Workflow:

1. User creates a note/task
2. Clicking **Save** serializes the data
3. Data is stored using:

```javascript
localStorage.setItem()
```

4. On reload, the app retrieves and rebuilds the workspace using:

```javascript
JSON.parse(localStorage.getItem())
```

This allows the application to persist user data even after reloads or browser restarts.

---

## 🎯 Inspiration

Inspired by modern productivity and journaling apps such as:

* TickTick
* Notion
* Milanote

AuraNotes was designed to provide a calm, aesthetic, and practical workspace experience.

---

## 📸 Demo

Add screenshots or screen recordings here.

Example:

```md
![AuraNotes Preview](preview.png)
```

---

## 📂 Project Structure

```bash
AuraNotes/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

---

## 🌸 Future Improvements

* Cloud sync support
* User authentication
* Drag-and-drop project cards
* Dark mode
* Rich text editor
* Calendar integration

---

## 👩‍💻 Author

Built as part of internship learning and frontend development practice.

✨ Still learning, still building.
