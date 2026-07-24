const userId = localStorage.getItem('userId');
if (!userId || userId === 'null' || userId === 'undefined') {
    alert("Access Denied! Please log in first.");
    window.location.href = 'login.html';
    throw new Error("Authentication required. Halting execution safely."); }
const input = document.getElementById('todo');
const button = document.getElementById('btn');
const list = document.getElementById('todolist');
let temp = []; 

async function loadTasks() {
    const res = await fetch(`http://localhost:3000/todos?userId=${userId}`);
    temp = await res.json();
    render();
}

function createNode(x) {
    const li = document.createElement('li');
 const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = x.completed;
 const task = document.createElement('span');
    task.textContent = x.text;
   if (x.completed) {
        task.style.textDecoration = 'line-through';
    }
      checkbox.addEventListener('change', async () => {
        await fetch(`http://localhost:3000/todos/${x._id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                completed: checkbox.checked
            })
        });

        loadTasks();
    });
    checkbox.classList.add('box');
    const delBtn = document.createElement('button');
    delBtn.textContent = "Delete";
    delBtn.classList.add('btn-delete');
  delBtn.addEventListener('click', async () => {
        await fetch(`http://localhost:3000/todos/${x._id}`, {
            method: 'DELETE'
        });

        loadTasks();
    });
 li.appendChild(checkbox);
    li.appendChild(task);
    li.appendChild(delBtn);
 return li;
}
function render() {
    list.innerHTML = '';
   temp.forEach((x) => {
        const node = createNode(x);
        list.appendChild(node);
    });
}
async function addTask() {
    const text = input.value.trim();
 if (!text) return;
 await fetch(`http://localhost:3000/todos`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            text: text, 
            userId: userId})
    });
 input.value = '';
    loadTasks();}
button.addEventListener('click', addTask);
input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }});
loadTasks();
