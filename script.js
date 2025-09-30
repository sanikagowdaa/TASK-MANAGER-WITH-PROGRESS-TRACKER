(() => {
  const LS_KEY = 'sm_task_manager_v1';
  const taskInput = document.getElementById('taskInput');
  const addBtn = document.getElementById('addBtn');
  const taskListEl = document.getElementById('taskList');
  const countPill = document.getElementById('countPill');
  const completedCountEl = document.getElementById('completedCount');
  const totalCountEl = document.getElementById('totalCount');
  const progressBarFill = document.querySelector('.progress-bar > i');
  const donutArc = document.getElementById('donutArc');
  const donutCenter = document.getElementById('donutCenter');
  const filters = document.querySelectorAll('.filters button');
  const searchEl = document.getElementById('search');
  const prioritySelect = document.getElementById('prioritySelect');
  const dueDateInput = document.getElementById('dueDate');
  const tagInput = document.getElementById('tagInput');
  const importSample = document.getElementById('importSample');
  const clearCompleted = document.getElementById('clearCompleted');
  const clearAll = document.getElementById('clearAll');

  let tasks = [];

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2,7);
  }

  function load() {
    try { tasks = JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch(e){ tasks = []; }
  }
  function save() { localStorage.setItem(LS_KEY, JSON.stringify(tasks)); render(); }

  function addTaskFromInput(){
    const title = taskInput.value.trim();
    if(!title) return;
    const t = {
      id: uid(),
      title,
      done:false,
      priority: prioritySelect.value,
      due: dueDateInput.value || null,
      tags: tagInput.value.split(',').map(s=>s.trim()).filter(Boolean),
      created: new Date().toISOString()
    };
    tasks.unshift(t);
    taskInput.value = ''; tagInput.value = ''; dueDateInput.value = ''; prioritySelect.value='normal';
    save();
  }

  function render(){
    const q = searchEl.value.trim().toLowerCase();
    let visible = tasks.filter(t => {
      if(activeFilter==='active' && t.done) return false;
      if(activeFilter==='completed' && !t.done) return false;
      if(q && !(t.title.toLowerCase().includes(q) || (t.tags||[]).join(' ').toLowerCase().includes(q))) return false;
      return true;
    });

    taskListEl.innerHTML = '';
    visible.forEach(t=>{
      const div = document.createElement('div');
      div.className='task';
      div.innerHTML = `
        <div>
          <input type="checkbox" ${t.done?'checked':''}/>
          <span>${t.done?`<s>${t.title}</s>`:t.title} (${t.priority})</span>
        </div>
        <div>
          <button class="ghost edit">Edit</button>
          <button class="ghost del">Delete</button>
        </div>`;
      div.querySelector('input').addEventListener('change', ()=>toggleDone(t.id));
      div.querySelector('.edit').addEventListener('click', ()=>openEdit(t.id));
      div.querySelector('.del').addEventListener('click', ()=>removeTask(t.id));
      taskListEl.appendChild(div);
    });
    updateCounts();
  }

  function toggleDone(id){ const t = tasks.find(x=>x.id===id); if(!t) return; t.done=!t.done; save(); }
  function removeTask(id){ tasks = tasks.filter(x=>x.id!==id); save(); }
  function openEdit(id){
    const t = tasks.find(x=>x.id===id); if(!t) return;
    const newTitle = prompt("Edit task", t.title);
    if(newTitle) { t.title=newTitle; save(); }
  }

  function updateCounts(){
    const total = tasks.length, completed = tasks.filter(t=>t.done).length;
    countPill.textContent = `${total} tasks`;
    completedCountEl.textContent = completed;
    totalCountEl.textContent = total;
    const pct = total?Math.round((completed/total)*100):0;
    progressBarFill.style.width = pct+'%';
    donutArc.setAttribute('stroke-dasharray', `${pct} ${100-pct}`);
    donutCenter.textContent = pct+'%';
  }

  let activeFilter='all';
  filters.forEach(b=> b.addEventListener('click', ()=>{ activeFilter=b.dataset.filter; filters.forEach(x=>x.classList.remove('active')); b.classList.add('active'); render(); }));

  addBtn.addEventListener('click', addTaskFromInput);
  taskInput.addEventListener('keydown', e=>{ if(e.key==='Enter') addTaskFromInput(); });
  searchEl.addEventListener('input', ()=>render());
  clearCompleted.addEventListener('click', ()=>{ tasks=tasks.filter(t=>!t.done); save(); });
  clearAll.addEventListener('click', ()=>{ if(confirm("Clear all tasks?")){ tasks=[]; save(); }});
  importSample.addEventListener('click', ()=>{ tasks.push({id:uid(),title:"Sample Task",done:false,priority:"high",due:null,tags:["demo"],created:new Date().toISOString()}); save(); });

  load(); render();
})();