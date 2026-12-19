import { useEffect, useState } from 'react';
import { X, Sparkles, WandSparkles, Plus, Trash2 } from 'lucide-react';
import { request } from '../lib/api';

const blank = { title:'', description:'', category:'Personal', priority:'Medium', status:'Pending', dueDate:'', steps:[] };
export default function TaskModal({ task, token, onClose, onSave }) {
  const [form, setForm] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [aiBusy, setAiBusy] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    if (task) setForm({ ...blank, ...task, dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0,10) : '', steps: task.steps || [] });
    else setForm(blank);
  }, [task]);
  const update = (key, value) => setForm(old => ({...old, [key]:value}));
  async function ai(mode) {
    if (!form.title.trim()) { setError('Enter a task title first, then try AI.'); return; }
    setAiBusy(mode); setError('');
    try {
      const data = await request(`/ai/${mode}`, { method:'POST', body:JSON.stringify({title:form.title, description:form.description}) }, token);
      if (mode === 'generate') update('description', data.description);
      else update('steps', data.steps.map(text => ({text, done:false})));
    } catch (e) { setError(e.message); } finally { setAiBusy(''); }
  }
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try { await onSave({...form, dueDate:form.dueDate || null, steps:form.steps.map(s => typeof s === 'string' ? {text:s,done:false} : s)}); }
    catch(e) { setError(e.message); } finally { setBusy(false); }
  }
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <form className="task-modal" onSubmit={submit}>
      <div className="modal-head"><div><span className="eyebrow muted">{task ? 'KEEP THE MOMENTUM' : 'MAKE IT HAPPEN'}</span><h2>{task ? 'Edit task' : 'Create a task'}</h2></div><button type="button" className="icon-btn" onClick={onClose}><X/></button></div>
      <label>Task title<input autoFocus maxLength="120" value={form.title} onChange={e=>update('title',e.target.value)} placeholder="What needs to get done?" required/></label>
      <label>Description<textarea rows="3" maxLength="2000" value={form.description} onChange={e=>update('description',e.target.value)} placeholder="Add a little context…"/></label>
      <div className="ai-actions"><button type="button" className="ai-btn" disabled={!!aiBusy} onClick={()=>ai('generate')}><Sparkles size={15}/>{aiBusy==='generate'?'Thinking…':'Write with AI'}</button><button type="button" className="ai-btn" disabled={!!aiBusy} onClick={()=>ai('breakdown')}><WandSparkles size={15}/>{aiBusy==='breakdown'?'Breaking it down…':'Break into steps'}</button></div>
      <div className="form-grid">
        <label>Category<input value={form.category} maxLength="40" onChange={e=>update('category',e.target.value)} placeholder="e.g. Work"/></label>
        <label>Due date<input type="date" value={form.dueDate} onChange={e=>update('dueDate',e.target.value)}/></label>
        <label>Priority<select value={form.priority} onChange={e=>update('priority',e.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label>
        <label>Status<select value={form.status} onChange={e=>update('status',e.target.value)}><option>Pending</option><option>In Progress</option><option>Completed</option></select></label>
      </div>
      {form.steps.length > 0 && <div className="steps-editor"><div className="steps-title">AI action steps <span>{form.steps.length} steps</span></div>{form.steps.map((step,i)=><div className="step-edit" key={i}><input value={step.text ?? step} onChange={e=>update('steps',form.steps.map((s,j)=>j===i?{...s,text:e.target.value}:s))}/><button type="button" className="icon-btn tiny" onClick={()=>update('steps',form.steps.filter((_,j)=>j!==i))}><Trash2 size={15}/></button></div>)}<button type="button" className="text-btn" onClick={()=>update('steps',[...form.steps,{text:'',done:false}])}><Plus size={14}/> Add a step</button></div>}
      {error && <div className="alert">{error}</div>}
      <div className="modal-foot"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button className="primary-btn" disabled={busy}>{busy?'Saving…':task?'Save changes':'Create task'}</button></div>
    </form>
  </div>;
}
