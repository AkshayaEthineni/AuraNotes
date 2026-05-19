const STORAGE_KEY = 'auranotes_workspace_items';

const landing = document.getElementById('landing');
const dashboard = document.getElementById('dashboard');
const getStartedBtn = document.getElementById('getStartedBtn');
const demoBtn = document.getElementById('demoBtn');
const searchInput = document.getElementById('searchInput');
const savedCards = document.getElementById('savedCards');
const savedEmpty = document.getElementById('savedEmpty');
const greetingTitle = document.getElementById('greetingTitle');
const dateLine = document.getElementById('dateLine');
const alarmBanner = document.getElementById('alarmBanner');
const alarmTitle = document.getElementById('alarmTitle');
const alarmMessage = document.getElementById('alarmMessage');
const stopAlarmBtn = document.getElementById('stopAlarmBtn');
const alarmSound = document.getElementById('alarmSound');

const tabButtons = document.querySelectorAll('.tab-button');
const tabPanels = document.querySelectorAll('.tab-panel');

const stickyForm = document.getElementById('stickyForm');
const taskTitle = document.getElementById('taskTitle');
const taskTime = document.getElementById('taskTime');
const taskDescription = document.getElementById('taskDescription');
const stickyClear = document.getElementById('stickyClear');

const notesForm = document.getElementById('notesForm');
const noteTitle = document.getElementById('noteTitle');
const noteContent = document.getElementById('noteContent');
const notesClear = document.getElementById('notesClear');

const projectForm = document.getElementById('projectForm');
const projectTitle = document.getElementById('projectTitle');
const projectTagInput = document.getElementById('projectTagInput');
const addTagBtn = document.getElementById('addTagBtn');
const projectTags = document.getElementById('projectTags');
const projectImage = document.getElementById('projectImage');
const imagePreview = document.getElementById('imagePreview');
const projectIdeaInput = document.getElementById('projectIdeaInput');
const addIdeaBtn = document.getElementById('addIdeaBtn');
const projectIdeas = document.getElementById('projectIdeas');
const projectClear = document.getElementById('projectClear');

let items = [];
let activeTab = 'sticky';
let alarmItemId = null;
let tags = [];
let ideas = [];
let draggingId = null;

function init() {
  items = loadItems();
  setDate();
  bindEvents();
  renderSavedItems();
  renderProjectIdeas();
  startAlarmWatcher();
}

function bindEvents() {
  getStartedBtn.addEventListener('click', openDashboard);
  demoBtn.addEventListener('click', () => {
    createDemoEntries();
    openDashboard();
  });

  tabButtons.forEach(button => button.addEventListener('click', handleTabChange));
  searchInput.addEventListener('input', renderSavedItems);
  stickyForm.addEventListener('submit', handleStickySave);
  notesForm.addEventListener('submit', handleNoteSave);
  projectForm.addEventListener('submit', handleProjectSave);
  stickyClear.addEventListener('click', clearStickyForm);
  notesClear.addEventListener('click', clearNotesForm);
  projectClear.addEventListener('click', clearProjectForm);
  stopAlarmBtn.addEventListener('click', stopAlarm);
  addTagBtn.addEventListener('click', addProjectTag);
  projectTagInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addProjectTag();
    }
  });
  projectImage.addEventListener('change', handleImageUpload);
  addIdeaBtn.addEventListener('click', addIdeaCard);
  projectIdeaInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addIdeaCard();
    }
  });
  projectIdeas.addEventListener('dragover', event => event.preventDefault());
  projectIdeas.addEventListener('drop', handleDropIdea);
}

function openDashboard() {
  landing.classList.add('hidden');
  dashboard.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setDate() {
  const now = new Date();
  const dateText = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  greetingTitle.textContent = 'Welcome back.';
  dateLine.textContent = dateText;
}

function handleTabChange(event) {
  const selected = event.currentTarget.dataset.tab;
  if (!selected) return;
  activeTab = selected;
  tabButtons.forEach(button => button.classList.toggle('active', button.dataset.tab === selected));
  tabPanels.forEach(panel => panel.classList.toggle('hidden', panel.id !== 'tab' + capitalize(selected)));
}

function activateTab(tabName) {
  activeTab = tabName;
  tabButtons.forEach(button => button.classList.toggle('active', button.dataset.tab === tabName));
  tabPanels.forEach(panel => panel.classList.toggle('hidden', panel.id !== 'tab' + capitalize(tabName)));
}

function handleStickySave(event) {
  event.preventDefault();
  const title = taskTitle.value.trim();
  const time = taskTime.value;
  const description = taskDescription.value.trim();
  if (!title || !time) {
    alert('Please add a title and reminder time.');
    return;
  }
  const item = {
    id: Date.now(),
    mode: 'sticky',
    title,
    description,
    tag: 'Task',
    reminder: time,
    createdAt: new Date().toISOString(),
    alarmTriggered: false
  };
  items.unshift(item);
  persistItems();
  renderSavedItems();
  clearStickyForm();
}

function handleNoteSave(event) {
  event.preventDefault();
  const title = noteTitle.value.trim();
  const content = noteContent.value.trim();
  if (!title || !content) {
    alert('Please add a title and note content.');
    return;
  }
  const item = {
    id: Date.now(),
    mode: 'notes',
    title,
    content,
    tag: 'Notes',
    createdAt: new Date().toISOString()
  };
  items.unshift(item);
  persistItems();
  renderSavedItems();
  clearNotesForm();
}

function handleProjectSave(event) {
  event.preventDefault();
  const title = projectTitle.value.trim();
  if (!title) {
    alert('Please add a project title.');
    return;
  }
  const item = {
    id: Date.now(),
    mode: 'project',
    title,
    tags: [...tags],
    image: imagePreview.querySelector('img') ? imagePreview.querySelector('img').src : null,
    ideas: [...ideas],
    tag: 'Project',
    createdAt: new Date().toISOString()
  };
  items.unshift(item);
  persistItems();
  renderSavedItems();
  clearProjectForm();
}

function clearStickyForm() {
  taskTitle.value = '';
  taskTime.value = '';
  taskDescription.value = '';
}

function clearNotesForm() {
  noteTitle.value = '';
  noteContent.value = '';
}

function clearProjectForm() {
  projectTitle.value = '';
  projectTagInput.value = '';
  projectTags.innerHTML = '';
  projectImage.value = '';
  imagePreview.innerHTML = '';
  imagePreview.classList.add('hidden');
  projectIdeaInput.value = '';
  projectIdeas.innerHTML = '';
  tags = [];
  ideas = [];
}

function clearForms() {
  clearStickyForm();
  clearNotesForm();
  clearProjectForm();
}

function renderSavedItems() {
  const query = searchInput.value.trim().toLowerCase();
  savedCards.innerHTML = '';
  const filtered = items.filter(item => {
    const text = [item.title, item.description || item.content || '', (item.tags || []).join(' '), item.tag].join(' ').toLowerCase();
    return !query || text.includes(query);
  });
  if (!filtered.length) {
    savedEmpty.style.display = 'block';
    return;
  }
  savedEmpty.style.display = 'none';
  filtered.forEach(item => {
    const card = document.createElement('article');
    card.className = 'saved-card';
    if (alarmItemId === item.id) card.classList.add('ringing');
    card.addEventListener('click', () => loadSavedItem(item.id));

    const title = document.createElement('h3');
    title.className = 'saved-card-title';
    title.textContent = item.title;

    const meta = document.createElement('div');
    meta.className = 'saved-card-meta';
    meta.innerHTML = `<span class="badge">${item.tag}</span><span class="saved-card-time">${formatSavedTime(item)}</span>`;

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'saved-card-delete';
    deleteButton.textContent = '✕';
    deleteButton.title = 'Delete saved item';
    deleteButton.addEventListener('click', event => {
      event.stopPropagation();
      deleteSavedItem(item.id);
    });
    meta.appendChild(deleteButton);

    const preview = document.createElement('p');
    preview.className = 'saved-card-preview';
    if (item.mode === 'sticky') {
      preview.textContent = item.description;
    } else if (item.mode === 'notes') {
      preview.textContent = item.content;
    } else {
      preview.textContent = item.ideas.length ? item.ideas.map(i => i.text).join(' · ') : 'Create idea cards, tags, and inspiration.';
    }

    card.appendChild(title);
    card.appendChild(meta);
    card.appendChild(preview);
    savedCards.appendChild(card);
  });
}

function deleteSavedItem(id) {
  items = items.filter(item => item.id !== id);
  persistItems();
  if (alarmItemId === id) {
    alarmItemId = null;
    alarmBanner.classList.add('hidden');
  }
  renderSavedItems();
}

function loadSavedItem(id) {
  const item = items.find(entry => entry.id === id);
  if (!item) return;
  if (item.mode === 'sticky') {
    activateTab('sticky');
    taskTitle.value = item.title;
    taskTime.value = item.reminder;
    taskDescription.value = item.description;
  } else if (item.mode === 'notes') {
    activateTab('notes');
    noteTitle.value = item.title;
    noteContent.value = item.content;
  } else {
    activateTab('project');
    projectTitle.value = item.title;
    tags = [...item.tags];
    ideas = item.ideas.map(idea => ({ ...idea }));
    renderProjectTags();
    renderProjectIdeas();
    if (item.image) {
      imagePreview.innerHTML = `<img src="${item.image}" alt="Project inspiration">`;
      imagePreview.classList.remove('hidden');
    }
  }
}

function formatSavedTime(item) {
  if (item.mode === 'sticky') {
    return 'Due ' + new Date(item.reminder).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  }
  return new Date(item.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function addProjectTag() {
  const value = projectTagInput.value.trim();
  if (!value) return;
  if (!tags.includes(value)) {
    tags.push(value);
    renderProjectTags();
  }
  projectTagInput.value = '';
}

function renderProjectTags() {
  projectTags.innerHTML = '';
  tags.forEach((tag, index) => {
    const pill = document.createElement('span');
    pill.className = 'tag-pill';
    pill.innerHTML = `${tag} <button type="button" data-index="${index}">✕</button>`;
    pill.querySelector('button').addEventListener('click', () => {
      tags.splice(index, 1);
      renderProjectTags();
    });
    projectTags.appendChild(pill);
  });
}

function handleImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    imagePreview.innerHTML = `<img src="${reader.result}" alt="Project inspiration">`;
    imagePreview.classList.remove('hidden');
  };
  reader.readAsDataURL(file);
}

function addIdeaCard() {
  const text = projectIdeaInput.value.trim();
  if (!text) return;
  const idea = {
    id: Date.now().toString(),
    text
  };
  ideas.push(idea);
  projectIdeaInput.value = '';
  renderProjectIdeas();
}

function renderProjectIdeas() {
  projectIdeas.innerHTML = '';
  ideas.forEach(idea => {
    const card = document.createElement('div');
    card.className = 'idea-card';
    card.draggable = true;
    card.dataset.id = idea.id;
    card.innerHTML = `<p>${idea.text}</p>`;
    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);
    projectIdeas.appendChild(card);
  });
}

function handleDragStart(event) {
  draggingId = event.currentTarget.dataset.id;
  event.currentTarget.classList.add('dragging');
}

function handleDragEnd(event) {
  event.currentTarget.classList.remove('dragging');
}

function handleDropIdea(event) {
  event.preventDefault();
  const target = event.target.closest('.idea-card');
  if (!target) return;
  const draggedIndex = ideas.findIndex(item => item.id === draggingId);
  const targetIndex = ideas.findIndex(item => item.id === target.dataset.id);
  if (draggedIndex < 0 || targetIndex < 0 || draggedIndex === targetIndex) return;
  const [moved] = ideas.splice(draggedIndex, 1);
  ideas.splice(targetIndex, 0, moved);
  renderProjectIdeas();
}

function startAlarmWatcher() {
  checkAlarms();
  setInterval(checkAlarms, 1000);
}

function checkAlarms() {
  if (alarmItemId !== null) return;
  const now = Date.now();
  for (const item of items) {
    if (item.mode !== 'sticky' || item.alarmTriggered) continue;
    const due = new Date(item.reminder).getTime();
    if (!isNaN(due) && now >= due) {
      item.alarmTriggered = true;
      persistItems();
      triggerAlarm(item);
      break;
    }
  }
}

function triggerAlarm(item) {
  alarmItemId = item.id;
  alarmTitle.textContent = item.title || 'Reminder due';
  alarmMessage.textContent = item.description || 'Your sticky task is ready.';
  alarmBanner.classList.remove('hidden');
  try {
    alarmSound.currentTime = 0;
    alarmSound.play();
  } catch (error) {
    console.warn('Alarm playback blocked:', error);
  }
  renderSavedItems();
}

function stopAlarm() {
  alarmBanner.classList.add('hidden');
  alarmSound.pause();
  alarmItemId = null;
  renderSavedItems();
}

function loadItems() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function persistItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function getNextHour() {
  const next = new Date(Date.now() + 3600000);
  const offset = next.getTimezoneOffset();
  const local = new Date(next.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function createDemoEntries() {
  if (items.length) return;
  items = [
    {
      id: Date.now() + 1,
      mode: 'sticky',
      title: 'Exam Review',
      description: 'Finish flashcards and schedule a study block.',
      tag: 'Task',
      reminder: getNextHour(),
      createdAt: new Date().toISOString(),
      alarmTriggered: false
    },
    {
      id: Date.now() + 2,
      mode: 'notes',
      title: 'Morning Journal',
      content: 'Grateful for calm routines, steady progress, and fresh ideas.',
      tag: 'Notes',
      createdAt: new Date().toISOString()
    },
    {
      id: Date.now() + 3,
      mode: 'project',
      title: 'Design Sprint',
      tags: ['Research', 'UX', 'Storyboarding'],
      ideas: [
        { id: '1', text: 'Moodboard' },
        { id: '2', text: 'Feature list' },
        { id: '3', text: 'Timeline' }
      ],
      image: null,
      tag: 'Project',
      createdAt: new Date().toISOString()
    }
  ];
  persistItems();
  renderSavedItems();
}

init();
