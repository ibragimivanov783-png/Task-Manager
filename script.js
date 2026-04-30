const taskForm = document.getElementById('task-form')
const taskInput = document.getElementById('task-input')
const taskList = document.getElementById('task-list')
let tasks = []

// пользователи, это как HashMap<user, pass>
let users = []
// для локального взаимодействия, в будущем, можно сделать плашку типа "зашел как currentUser"
let currentUser = null
// ооп, { "Piska_Negra": [...], "Uebok": [...] }
let allTasks = {}

function showToast(message, duration = 2000) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.remove('hidden');
  setTimeout(() => {
    toast.classList.add('hidden');
  }, duration);
} // Функция для отображения всплывающего сообщения (тоста), СПИЗДИЛ С ИНТЕРНЕТА, ЧТОБЫ НЕ ПИСАТЬ СВОЙ, КОТОРЫЙ БЫЛ БЫ НАПИСАН ЧЕРЕЗ ЖОПУ

function updateUserGreeting() {
  const nameSpan = document.getElementById('username-display');
  if (currentUser) {
    nameSpan.textContent = currentUser;
  } else {
    nameSpan.textContent = 'Error'; // или 'Guest', Хотя, невозможно что бы это окно было НЕ заполнено
  }
}

// работа с localStorage
function loadDataFromStorage() {
  // users: [{username, password}], allTasks: {username: [tasks]}, currentUser: string
  try {
    const u = localStorage.getItem('users')
    users = u ? JSON.parse(u) : []
  } catch {
    users = []
  }
  try {
    const t = localStorage.getItem('allTasks')
    allTasks = t ? JSON.parse(t) : {}
  } catch {
    allTasks = {}
  }
  try {
    const cu = localStorage.getItem('currentUser')
    currentUser = cu || null
  } catch {
    currentUser = null
  }
}

function saveUsers() {
  localStorage.setItem('users', JSON.stringify(users))
}

function saveAllTasks() {
  localStorage.setItem('allTasks', JSON.stringify(allTasks))
}

function saveCurrentUser() {
  localStorage.setItem('currentUser', currentUser || '')
}

// сохраняет задачи только для текущего пользователя
function saveTasksForCurrentUser() {
  if (currentUser) {
    allTasks[currentUser] = tasks
    saveAllTasks()
  }
}

// рендер задач
function renderTasks() {
  taskList.innerHTML = ''
  tasks.forEach((task, i) => {
    const li = document.createElement('li')
    li.className = 'task-item'
    li.dataset.index = i
    li.innerHTML = `
      <span class="task-index">${i + 1}.</span>
      <span class="task-name${task.completed ? ' completed' : ''}">${task.name}</span>
      <span class="delete-btn" title="Удалить">&#x2716;</span>
      <span class="checkbox-container"><input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}></span>
    `
    // &#x2716; - это символ "X" для кнопки удаления
    li.onmouseenter = () => {
      li.querySelector('.delete-btn').style.opacity = 1
      li.querySelector('.checkbox-container').style.opacity = 1
    }
    // скрытие
    li.onmouseleave = () => {
      li.querySelector('.delete-btn').style.opacity = 0
      li.querySelector('.checkbox-container').style.opacity = 0
    }
    // скрыть по умолчанию
    li.querySelector('.delete-btn').style.opacity = 0
    li.querySelector('.checkbox-container').style.opacity = 0
    taskList.appendChild(li)
  })
}

// обработчик задач (делегирование)
taskList.onclick = (e) => {
  const li = e.target.closest('.task-item')
  if (!li) return
  const idx = +li.dataset.index
  if (e.target.classList.contains('delete-btn')) {
    if (idx >= 0 && idx < tasks.length) {
      tasks.splice(idx, 1)
      saveTasksForCurrentUser()
      renderTasks()
    }
  }
  if (e.target.classList.contains('task-checkbox')) {
    if (idx >= 0 && idx < tasks.length) {
      tasks[idx].completed = e.target.checked
      saveTasksForCurrentUser()
      renderTasks()
    }
  }
}

// добавление задачи
taskForm.onsubmit = (e) => {
  e.preventDefault()
  const value = taskInput.value.trim()
  if (value) {
    tasks.push({ name: value, completed: false })
    saveTasksForCurrentUser()
    renderTasks()
    taskInput.value = ''
  }
}

// переключение панелей
function showAppPanel() {
  document.getElementById('app-panel').classList.remove('hidden')
  document.getElementById('auth-panel').classList.add('hidden')
}

function showAuthPanel() {
  document.getElementById('auth-panel').classList.remove('hidden')
  document.getElementById('app-panel').classList.add('hidden')
}

function cleanAndHideForms() {
  document.getElementById('reg-username').value = ''
  document.getElementById('reg-password').value = ''

  document.getElementById('username').value = ''
  document.getElementById('password').value = ''

  document.getElementById('login-form').classList.add('hidden')
  document.getElementById('register-form').classList.add('hidden')
}

// переключение форм логин/регистрация
document.getElementById('show-login').onclick = () => {
  document.getElementById('login-form').classList.remove('hidden')
  document.getElementById('register-form').classList.add('hidden')
}
document.getElementById('show-register').onclick = () => {
  document.getElementById('register-form').classList.remove('hidden')
  document.getElementById('login-form').classList.add('hidden')
}

// обработчик регистрации
document.getElementById('register-form').onsubmit = (e) => {
  e.preventDefault()
  const username = document.getElementById('reg-username').value.trim()
  const password = document.getElementById('reg-password').value
  if (!username || !password) return
  if (users.some((u) => u.username === username)) {
    showToast('Error: User already exists')
    return
  }
  users.push({ username, password })
  saveUsers()
  allTasks[username] = []
  saveAllTasks()
  currentUser = username
  saveCurrentUser()
  tasks = []

  renderTasks()
  updateUserGreeting();
  showAppPanel()
}

// обработчик логина
document.getElementById('login-form').onsubmit = (e) => {
  e.preventDefault()
  const username = document.getElementById('username').value.trim()
  const password = document.getElementById('password').value
  const user = users.find((u) => u.username === username && u.password === password)
  if (!user) {
    showToast('Error: Invalid username or password or you!')
    return
  }
  currentUser = username
  saveCurrentUser()
  tasks = Array.isArray(allTasks[username]) ? allTasks[username] : []

  renderTasks()
  updateUserGreeting()
  showAppPanel()
}

// обработчик логаута
document.getElementById('logout-btn').addEventListener('click', function() {
  // 1. Очистить текущего пользователя
  currentUser = null;
  localStorage.removeItem('currentUser');

  // 2. Сохранить изменения
  saveCurrentUser();
  updateUserGreeting();

  // 3. Отчистить формы
  cleanAndHideForms()

  // 4. Переключить панели
  showAuthPanel()
});

// инициализация
function init() {
  loadDataFromStorage()
  if (currentUser && users.some((u) => u.username === currentUser)) {
    tasks = Array.isArray(allTasks[currentUser]) ? allTasks[currentUser] : []
    renderTasks()
    updateUserGreeting()
    showAppPanel()
  } else {
    cleanAndHideForms()
    showAuthPanel()
  }
}

init()