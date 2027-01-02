import { useState } from 'react'
import { Mail, Pencil, Phone, Plus, Search, ShieldCheck, Trash2, ToggleLeft, ToggleRight, UserCheck } from 'lucide-react'
import { Button, Card, Input, Modal, Select, Badge } from '../ui'
import { useStore } from '../store'
import { Role, User } from '../types'

export function Staff() {
  const users = useStore(state => state.users)
  const roles = useStore(state => state.roles)
  const toggleUser = useStore(state => state.toggleUser)
  const deleteUser = useStore(state => state.deleteUser)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<User | null | undefined>(undefined)
  const shown = users.filter(user => `${user.name} ${user.email} ${user.phone || ''}`.toLowerCase().includes(query.toLowerCase()))
  const remove = (user: User) => { if (window.confirm(`Delete ${user.name}?`)) deleteUser(user.id) }
  return <><div className="page-heading"><div><p className="muted">The people who make the room feel like home.</p><h2>Staff management</h2></div><Button onClick={() => setEditing(null)}><Plus size={17}/> Add staff member</Button></div><div className="staff-summary"><Card><UserCheck size={20}/><div><strong>{users.filter(user => user.active).length}</strong><span>Active members</span></div></Card><Card><ShieldCheck size={20}/><div><strong>{users.filter(user => user.role === 'Administrator').length}</strong><span>Administrators</span></div></Card><Card><span className="big-role">G</span><div><strong>{users.filter(user => user.role === 'Game Attendant').length}</strong><span>Game attendants</span></div></Card></div><Card className="toolbar"><div className="search-wrap"><Search size={17}/><Input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search name, phone, or email..."/></div></Card><Card className="table-card"><table><thead><tr><th>Team member</th><th>Role</th><th>Contact</th><th>Status</th><th className="staff-actions-heading">Actions</th></tr></thead><tbody>{shown.map(user => <tr key={user.id}><td><div className="person"><div className="avatar">{user.avatar}</div><div><b>{user.name}</b><small>{user.email}</small></div></div></td><td><Badge tone={user.role === 'Administrator' ? 'purple' : user.role === 'Cashier' ? 'brown' : 'blue'}>{user.role}</Badge></td><td><div className="contact"><span><Phone size={14}/>{user.phone || 'No phone added'}</span><span><Mail size={14}/>{user.email}</span></div></td><td><Badge tone={user.active ? 'green' : 'red'}>{user.active ? 'Active' : 'Inactive'}</Badge></td><td><div className="row-actions staff-actions"><button className={`table-action icon-only status-toggle ${user.active ? 'is-active' : 'is-inactive'}`} title={user.active ? 'Deactivate user' : 'Activate user'} aria-label={user.active ? 'Deactivate user' : 'Activate user'} onClick={() => toggleUser(user.id)}>{user.active ? <ToggleRight size={20}/> : <ToggleLeft size={20}/>}</button><button className="table-action icon-only" title="Edit user" aria-label="Edit user" onClick={() => setEditing(user)}><Pencil size={15}/></button><button className="table-action icon-only danger-text" title="Delete user" aria-label="Delete user" onClick={() => remove(user)}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></Card>{editing !== undefined && <StaffForm user={editing} roles={roles} onClose={() => setEditing(undefined)}/>}</>
}

function StaffForm({ user, roles, onClose }: { user: User | null; roles: string[]; onClose: () => void }) {
  const save = useStore(state => state.saveUser)
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [role, setRole] = useState<Role>(user?.role || roles[0] || 'Waiter')
  const [active, setActive] = useState(user?.active ?? true)
  const submit = () => { if (!name.trim() || !email.trim() || !phone.trim()) return; save({ id: user?.id || `user-${Date.now()}`, name: name.trim(), email: email.trim(), phone: phone.trim(), role, avatar: name.split(' ').map(value => value[0]).join('').slice(0, 2).toUpperCase(), active }); onClose() }
  return <Modal title={user ? 'Edit staff member' : 'Add staff member'} onClose={onClose}><div className="form-group"><label>Full name<Input value={name} onChange={event => setName(event.target.value)} placeholder="Full name"/></label><label>Phone number<Input value={phone} onChange={event => setPhone(event.target.value)} placeholder="+251 9..."/></label><label>Email<Input value={email} onChange={event => setEmail(event.target.value)} placeholder="email@hearthbean.local"/></label><label>Role<Select value={role} onChange={event => setRole(event.target.value)}>{roles.map(item => <option key={item}>{item}</option>)}</Select></label>{user && <label>Status<Select value={active ? 'Active' : 'Inactive'} onChange={event => setActive(event.target.value === 'Active')}><option>Active</option><option>Inactive</option></Select></label>}</div><Button className="full-width" disabled={!name.trim() || !email.trim() || !phone.trim()} onClick={submit}>Save staff member</Button></Modal>
}
