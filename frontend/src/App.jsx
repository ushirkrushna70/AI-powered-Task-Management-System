import { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowDownRight, ArrowUpRight, Bell, CalendarDays, Check, CheckCheck, ChevronDown, CircleHelp, Clock3, Command, Filter, LayoutDashboard, LogOut, Menu, MoreHorizontal, Plus, Search, Settings2, Sparkles, Target, TrendingUp, X, Zap } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthScreen from './components/AuthScreen';
import TaskModal from './components/TaskModal';
import { request } from './lib/api';

const dayName = new Intl.DateTimeFormat('en', { weekday:'long' }).format(new Date());
const dateLabel = new Intl.DateTimeFormat('en', { month:'long', day:'numeric', year:'numeric' }).format(new Date());
const initials = name => (name || 'U').split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase();

function Dashboard() {
  const { user, token, logout } = useAuth();
  const [tasks,setTasks] = useState([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [modal,setModal] = useState(null);
  const [search,setSearch] = useState('');
  const [status,setStatus] = useState('All tasks');
  const [priority,setPriority] = useState('All priorities');
  const [sort,setSort] = useState('newest');
  const [mobileNav,setMobileNav] = useState(false);
  const [toast,setToast] = useState('');
  async function load() {
    setLoading(true); setError('');
    try { const data=await request('/tasks',{},token); setTasks(data.tasks); }
    catch(e){setError(e.message);} finally{setLoading(false);}
  }
  useEffect(()=>{load();},[token]);
  const filtered = useMemo(()=>tasks.filter(t=>{
    const q=search.toLowerCase();
    return (!q || t.title.toLowerCase().includes(q) || (t.description||'').toLowerCase().includes(q)) &&
      (status==='All tasks'||t.status===status) && (priority==='All priorities'||t.priority===priority);
  }).sort((a,b)=>sort==='oldest'?new Date(a.createdAt)-new Date(b.createdAt):sort==='due'?new Date(a.dueDate||'9999')-new Date(b.dueDate||'9999'):sort==='priority'?['Low','Medium','High'].indexOf(b.priority)-['Low','Medium','High'].indexOf(a.priority):new Date(b.createdAt)-new Date(a.createdAt)),[tasks,search,status,priority,sort]);
  const stats = { total:tasks.length, done:tasks.filter(t=>t.status==='Completed').length, progress:tasks.filter(t=>t.status==='In Progress').length, pending:tasks.filter(t=>t.status==='Pending').length };
  const completion = stats.total ? Math.round(stats.done/stats.total*100) : 0;
  const chartData = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((day,i)=>({day,done:Math.max(0,Math.min(stats.done,Math.round(stats.done*(0.25+i*0.12))))}));
  async function saveTask(data) {
    const editing = modal?.task;
    const result = await request(editing?`/tasks/${editing._id}`:'/tasks',{method:editing?'PUT':'POST',body:JSON.stringify(data)},token);
    setModal(null); await load(); notify(editing?'Task updated':'Task created');
  }
  async function removeTask(task) {
    if(!window.confirm(`Delete "${task.title}"?`)) return;
    try { await request(`/tasks/${task._id}`,{method:'DELETE'},token); await load(); notify('Task deleted'); } catch(e){setError(e.message);}
  }
  async function quickStatus(task) {
    const next=task.status==='Completed'?'Pending':task.status==='Pending'?'In Progress':'Completed';
    try { await request(`/tasks/${task._id}`,{method:'PUT',body:JSON.stringify({status:next})},token); await load(); } catch(e){setError(e.message);}
  }
  function notify(message){setToast(message);setTimeout(()=>setToast(''),2600);}
  const upcoming = tasks.filter(t=>t.status!=='Completed'&&t.dueDate).sort((a,b)=>new Date(a.dueDate)-new Date(b.dueDate)).slice(0,3);
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?'open':''}`}>
      <div className="brand"><span className="brand-mark"><Sparkles size={18}/></span> syncsas<span className="brand-dot">.</span></div>
      <div className="workspace-label">WORKSPACE <ChevronDown size={13}/></div>
      <div className="workspace-card"><div className="workspace-icon">F</div><div><b>FocusFlow</b><small>Personal workspace</small></div><MoreHorizontal size={17}/></div>
      <div className="nav-label">MENU</div>
      <button className="nav-item active"><LayoutDashboard size={18}/> Overview <span className="nav-pill">⌘ 1</span></button>
      <button className="nav-item" onClick={()=>{setStatus('All tasks');document.getElementById('tasks-section')?.scrollIntoView({behavior:'smooth'});setMobileNav(false);}}><CheckCheck size={18}/> My tasks <span className="nav-count">{tasks.length}</span></button>
      <button className="nav-item" onClick={()=>{setStatus('In Progress');document.getElementById('tasks-section')?.scrollIntoView({behavior:'smooth'});setMobileNav(false);}}><CalendarDays size={18}/> In progress</button>
      <div className="nav-label projects-label">YOUR SPACE</div>
      <div className="mini-project"><span className="project-dot purple"/> Personal <span>{tasks.filter(t=>t.category==='Personal').length}</span></div>
      <div className="mini-project"><span className="project-dot blue"/> Work <span>{tasks.filter(t=>t.category==='Work').length}</span></div>
      <div className="sidebar-bottom">
        <div className="upgrade-card"><div className="upgrade-spark"><Zap size={16}/></div><b>A little progress<br/>goes a long way.</b><p>Keep your momentum going, one task at a time.</p></div>
        <button className="nav-item" onClick={()=>notify('You are all set. Settings are coming soon.')}><Settings2 size={18}/> Settings</button>
        <div className="profile-row"><div className="avatar">{initials(user.name)}</div><div className="profile-meta"><b>{user.name}</b><small>{user.email}</small></div><button className="icon-btn logout" title="Sign out" onClick={logout}><LogOut size={17}/></button></div>
      </div>
    </aside>
    {mobileNav&&<div className="mobile-scrim" onClick={()=>setMobileNav(false)}/>}
    <main className="main-content">
      <header className="topbar"><button className="mobile-menu icon-btn" onClick={()=>setMobileNav(!mobileNav)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>Overview</b></div><div className="top-actions"><div className="today-chip"><span className="online-dot"/> All systems productive</div><button className="icon-btn" title="Notifications" onClick={()=>notify('You are up to date!')}><Bell size={18}/></button><div className="avatar small">{initials(user.name)}</div></div></header>
      <div className="page-wrap">
        <section className="welcome-row"><div><div className="eyebrow muted">{dayName.toUpperCase()} · {dateLabel.toUpperCase()}</div><h1>Good {new Date().getHours()<12?'morning':new Date().getHours()<18?'afternoon':'evening'}, {user.name.split(' ')[0]} <span className="wave">✦</span></h1><p>Small steps every day lead to big things. Here's your overview.</p></div><button className="primary-btn create-main" onClick={()=>setModal({task:null})}><Plus size={18}/> New task</button></section>
        {error&&<div className="alert page-alert">{error}<button onClick={()=>setError('')}><X size={15}/></button></div>}
        <section className="stats-grid">
          <StatCard icon={<Target/>} label="Total tasks" value={stats.total} note="Across your workspace" tint="violet" trend="Your workload"/>
          <StatCard icon={<Activity/>} label="In progress" value={stats.progress} note="Keep the momentum" tint="blue" trend="Active now"/>
          <StatCard icon={<Clock3/>} label="To do" value={stats.pending} note="Ready when you are" tint="amber" trend="Up next"/>
          <StatCard icon={<CheckCheck/>} label="Completed" value={stats.done} note={`${completion}% completion rate`} tint="green" trend="Nice work"/>
        </section>
        <section className="content-grid">
          <div className="panel progress-panel"><div className="panel-head"><div><span className="eyebrow muted">YOUR ACTIVITY</span><h3>Progress overview</h3></div><span className="period-pill">This week <ChevronDown size={13}/></span></div>
            <div className="progress-summary"><div><strong>{completion}%</strong><span>tasks completed</span></div><div className="progress-track"><div style={{width:`${completion}%`}}/></div><span className="progress-caption">{stats.done} of {stats.total} tasks completed</span></div>
            <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{top:10,right:5,left:-25,bottom:0}}><defs><linearGradient id="progressFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8172ee" stopOpacity={0.22}/><stop offset="95%" stopColor="#8172ee" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#edf0f5" vertical={false}/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill:'#9aa2b2',fontSize:11}} dy={9}/><Tooltip contentStyle={{border:'1px solid #edf0f5',borderRadius:12,fontSize:12}}/><Area type="monotone" dataKey="done" stroke="#8172ee" strokeWidth={2.5} fill="url(#progressFill)"/></AreaChart></ResponsiveContainer></div>
          </div>
          <div className="panel focus-panel"><div className="panel-head"><div><span className="eyebrow muted">STAY ON TRACK</span><h3>Today's focus</h3></div><div className="focus-icon"><Sparkles size={17}/></div></div>
            <div className="focus-ring" style={{background:`conic-gradient(#776be1 ${completion}%, #efeff7 0)`}}><div className="ring-inner"><strong>{completion}%</strong><span>complete</span></div></div>
            <p className="focus-message">{stats.pending ? `You have ${stats.pending} task${stats.pending===1?'':'s'} waiting. Pick one and make a start.` : 'You are all caught up. Enjoy the breathing room!'}</p>
            <button className="soft-btn" onClick={()=>{setStatus('Pending');document.getElementById('tasks-section')?.scrollIntoView({behavior:'smooth'});}}>View pending tasks <ArrowUpRight size={15}/></button>
          </div>
        </section>
        <section className="panel tasks-panel" id="tasks-section">
          <div className="panel-head tasks-heading"><div><span className="eyebrow muted">YOUR WORK, YOUR PACE</span><h3>My tasks <span className="heading-count">{filtered.length}</span></h3></div><button className="secondary-btn add-small" onClick={()=>setModal({task:null})}><Plus size={16}/> Add task</button></div>
          <div className="toolbar"><div className="search-box"><Search size={16}/><input placeholder="Search your tasks..." value={search} onChange={e=>setSearch(e.target.value)}/>{search&&<button onClick={()=>setSearch('')}><X size={14}/></button>}</div><div className="filter-group"><Filter size={15}/><select value={status} onChange={e=>setStatus(e.target.value)}><option>All tasks</option><option>Pending</option><option>In Progress</option><option>Completed</option></select><select value={priority} onChange={e=>setPriority(e.target.value)}><option>All priorities</option><option>High</option><option>Medium</option><option>Low</option></select><select value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="due">Due date</option><option value="priority">Priority</option></select></div></div>
          {loading?<div className="loading-state"><span className="spinner"/>Loading your tasks…</div>:filtered.length===0?<div className="empty-state"><div className="empty-icon"><Command size={24}/></div><h4>{tasks.length?'No tasks match those filters':'Your canvas is clear'}</h4><p>{tasks.length?'Try a different search or filter.':'Add your first task and start building momentum.'}</p>{!tasks.length&&<button className="primary-btn" onClick={()=>setModal({task:null})}><Plus size={16}/> Create your first task</button>}</div>:<div className="task-list">{filtered.map(task=><TaskRow key={task._id} task={task} onEdit={()=>setModal({task})} onDelete={()=>removeTask(task)} onStatus={()=>quickStatus(task)}/>)}</div>}
        </section>
        <section className="bottom-grid"><div className="panel upcoming-panel"><div className="panel-head"><div><span className="eyebrow muted">PLAN AHEAD</span><h3>Upcoming deadlines</h3></div><CalendarDays size={18} className="muted-icon"/></div>{upcoming.length?upcoming.map(t=><div className="deadline-row" key={t._id}><div className="deadline-date"><b>{new Date(t.dueDate).getDate()}</b><small>{new Date(t.dueDate).toLocaleString('en',{month:'short'})}</small></div><div className="deadline-info"><b>{t.title}</b><small>{t.category}</small></div><span className={`priority-dot ${t.priority.toLowerCase()}`}/></div>):<div className="subtle-empty">No upcoming deadlines. Add a due date to a task to see it here.</div>}</div>
          <div className="quote-panel"><div className="quote-mark">“</div><p>Great things are done by a series of small things brought together.</p><span>VINCENT VAN GOGH</span><div className="quote-orb orb-one"/><div className="quote-orb orb-two"/></div></section>
        <footer className="footer"><span>© 2026 SyncSas · FocusFlow</span><span>Made for meaningful progress <Sparkles size={13}/></span></footer>
      </div>
    </main>
    {modal&&<TaskModal task={modal.task} token={token} onClose={()=>setModal(null)} onSave={saveTask}/>}
    {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}
function StatCard({icon,label,value,note,tint,trend}){return <div className="stat-card"><div className="stat-top"><div className={`stat-icon ${tint}`}>{icon}</div><span className="stat-trend">{trend}</span></div><div className="stat-value">{value}</div><div className="stat-label">{label}</div><div className="stat-note">{note}</div></div>}
function TaskRow({task,onEdit,onDelete,onStatus}){
 const due=task.dueDate?new Date(task.dueDate):null;
 return <div className={`task-row ${task.status==='Completed'?'is-done':''}`}><button className={`task-check ${task.status==='Completed'?'checked':''}`} onClick={onStatus} title="Change task status">{task.status==='Completed'&&<Check size={13}/>}</button><div className="task-main"><button className="task-title" onClick={onEdit}>{task.title}</button><div className="task-meta"><span>{task.category||'Personal'}</span>{due&&<><i/> <span className={due<new Date()&&task.status!=='Completed'?'overdue':''}><CalendarDays size={12}/>{due.toLocaleDateString('en',{month:'short',day:'numeric'})}</span></>}{task.steps?.length>0&&<><i/><span><CheckCheck size={12}/>{task.steps.filter(s=>s.done).length}/{task.steps.length} steps</span></>}</div></div><span className={`priority-tag ${task.priority.toLowerCase()}`}>{task.priority}</span><span className={`status-tag ${task.status.toLowerCase().replace(' ','-')}`}>{task.status}</span><div className="task-actions"><button className="icon-btn tiny" onClick={onEdit} title="Edit"><Settings2 size={15}/></button><button className="icon-btn tiny delete-btn" onClick={onDelete} title="Delete"><X size={16}/></button></div></div>
}
function AppGate(){const {user,checking}=useAuth();if(checking)return <div className="boot-screen"><span className="spinner"/>Preparing your workspace…</div>;return user?<Dashboard/>:<AuthScreen/>}
export default function App(){return <AuthProvider><AppGate/></AuthProvider>}
