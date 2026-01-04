let state;
let draggingLi = null;

const initialState = {
  mode: "dark",
  tab: "all",
  todo: [
    {
      id: 0,
      item: "Jog around the park 3x",
      status: "active",
    },
    {
      id: 1,
      item: "10 minutes meditation",
      status: "active",
    },
    {
      id: 2,
      item: "Read for 1 hour",
      status: "active",
    },
    {
      id: 3,
      item: "Pick up groceries",
      status: "active",
    },
  ],
};

try {
  state = JSON.parse(localStorage.getItem("todo")) || initialState;
  storeLocalStorage(state);
} catch {
  state = initialState;
}

const todoList = document.querySelector(".todo-list");
const submitForm = document.querySelector(".submit-form");
const activeCountParagraph = document.querySelector(".active-count");

const activeBtn = document.querySelector(".active-button");
const completedBtn = document.querySelector(".completed-button");
const allBtn = document.querySelector(".all-button");
const clearCompletedBtn = document.querySelector(".clear-completed");
const toggleModeBtn = document.querySelector(".toggle-mode");
const resetBtn = document.querySelector(".reset-button");
const toggleModeImg = document.querySelector(".toggle-mode-img");

const createMarkup = function (todoArr) {
  const markup = todoArr
    .map((listItem) => {
      return `<li class="to-do-list-item" data-id=${
        listItem.id
      } draggable="true"><button class="to-do-toggle ${
        listItem.status === "completed" ? "checked" : ""
      }"></button>${
        listItem.item
      }<button class="delete-item"><img src="images/icon-cross.svg" alt="delete button"></button></li>`;
    })
    .join("");

  return markup;
};

const renderListHTML = function (markup) {
  todoList.innerHTML = "";
  todoList.insertAdjacentHTML("afterbegin", markup);
};

const createCountActiveMarkup = function (state) {
  const activeCount = state.todo.filter(
    (item) => item.status === "active"
  ).length;
  return activeCount;
};

const renderActiveCountUI = function (state) {
  const activeCount = createCountActiveMarkup(state);
  activeCountParagraph.textContent = `${activeCount} item${
    activeCount === 1 ? "" : "s"
  } active`;
};

const filterActiveTodo = function (state) {
  const activeTodo = state.todo.filter((item) => item.status === "active");
  return activeTodo;
};

const filterCompletedTodo = function (state) {
  const completedTodo = state.todo.filter(
    (item) => item.status === "completed"
  );
  return completedTodo;
};

const getVisibleTodos = function (state) {
  if (state.tab === "active") {
    return filterActiveTodo(state);
  }
  if (state.tab === "completed") {
    return filterCompletedTodo(state);
  }
  return state.todo;
};

const renderTodoList = function (state) {
  const visibleTodos = getVisibleTodos(state);
  const markup = createMarkup(visibleTodos);
  renderListHTML(markup);
};

const updateUI = function (state) {
  renderTodoList(state);
  renderActiveCountUI(state);
};

const init = function () {
  updateUI(state);
};

init();

const addNewTodo = function (state, input) {
  const newItem = {
    id: Date.now(),
    item: input,
    status: "active",
  };

  const todo = [...state.todo, newItem];
  const newState = {
    ...state,
    todo,
  };

  return newState;
};

const deleteTodo = function (state, targetId) {
  const newTodo = state.todo.filter((item) => item.id !== +targetId);

  const newState = {
    ...state,
    todo: newTodo,
  };

  return newState;
};

const storeLocalStorage = function (state) {
  localStorage.setItem("todo", JSON.stringify(state));
};

const deleteCompleted = function () {
  const remainTodo = state.todo.filter((item) => item.status === "active");

  const newState = {
    ...state,
    todo: remainTodo,
  };

  return newState;
};

//update status of list item
const toggleActiveStatus = function (state, targetId) {
  const newTodo = state.todo.map((item) => {
    if (item.id === +targetId) {
      return {
        ...item,
        status: item.status === "active" ? "completed" : "active",
      };
    }
    return item;
  });

  const newState = {
    ...state,
    todo: newTodo,
  };
  return newState;
};

const toggleMode = function () {
  const newMode = state.mode === "dark" ? "light" : "dark";
  const newState = {
    ...state,
    mode: newMode,
  };
  return newState;
};

const renderModeUI = function () {
  document.querySelector("body").classList.toggle("light-mode");

  toggleModeImg.src = document.body.classList.contains("light-mode")
    ? "images/icon-moon.svg"
    : "images/icon-sun.svg";
};

const updateStateOrder = function () {
  const listItemAll = document.querySelectorAll(".to-do-list-item");
  const newStateOrder = Array.from(listItemAll).map((item) => +item.dataset.id);

  const newTodo = newStateOrder.map((item) =>
    state.todo.find((todoItem) => todoItem.id === item)
  );

  const newState = {
    ...state,
    todo: newTodo,
  };

  return newState;
};

const setTab = function (state, tab) {
  return {
    ...state,
    tab,
  };
};

//event listeners

//add new todo
submitForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const input = document.getElementById("todo").value;

  state = addNewTodo(state, input);
  storeLocalStorage(state);
  updateUI(state);
});

//clear completed todo
clearCompletedBtn.addEventListener("click", () => {
  state = deleteCompleted();
  storeLocalStorage(state);
  updateUI(state);
});

//filter todolist items
activeBtn.addEventListener("click", () => {
  state = setTab(state, "active");
  let activeTodo = filterActiveTodo(state);
  updateUI(state);
});

completedBtn.addEventListener("click", () => {
  state = setTab(state, "completed");
  let completedTodo = filterCompletedTodo(state);
  updateUI(state);
});

allBtn.addEventListener("click", () => {
  state = setTab(state, "all");

  updateUI(state);
});

todoList.addEventListener("click", (e) => {
  if (!e.target.classList.contains("to-do-toggle")) {
    return;
  }

  const targetBtn = e.target;
  const targetId = targetBtn.closest("li").dataset.id;
  state = toggleActiveStatus(state, targetId);

  storeLocalStorage(state);
  updateUI(state);
});

todoList.addEventListener("click", (e) => {
  if (!e.target.closest(".delete-item")) {
    return;
  }

  const targetBtn = e.target;
  const targetId = targetBtn.closest("li").dataset.id;
  state = deleteTodo(state, targetId);
  storeLocalStorage(state);
  updateUI(state);
});

toggleModeBtn.addEventListener("click", () => {
  state = toggleMode();
  renderModeUI();
});

todoList.addEventListener("dragstart", function (e) {
  draggingLi = e.target.closest("li");
});

todoList.addEventListener("dragover", function (e) {
  e.preventDefault();

  const target = e.target.closest(".to-do-list-item");

  if (!target && target === draggingLi) return;

  const rect = target.getBoundingClientRect();
  const next = (e.clientY - rect.top) / (rect.bottom - rect.top) > 0.5;
  todoList.insertBefore(draggingLi, (next && target.nextSibling) || target);
});

todoList.addEventListener("dragend", function (e) {
  draggingLi = null;

  state = updateStateOrder();
  storeLocalStorage(state);
});

resetBtn.addEventListener("click", () => {
  localStorage.removeItem("todo");
  state = initialState;
  storeLocalStorage(state);
  init();
});
