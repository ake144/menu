import { useState } from 'react'
import { Edit3, Plus, Trash2 } from 'lucide-react'
import { Button, Card, Input, Modal, Badge } from '../ui'
import { useStore } from '../store'

export function RoleManagement() {
  const roles = useStore(state => state.roles)
  const users = useStore(state => state.users)
  const addRole = useStore(state => state.addRole)
  const updateRole = useStore(state => state.updateRole)
  const deleteRole = useStore(state => state.deleteRole)
  const [editing, setEditing] = useState<string | null | undefined>(undefined)
  const [name, setName] = useState('')
  const openCreate = () => { setName(''); setEditing(null) }
  const openEdit = (role: string) => { setName(role); setEditing(role) }
  const save = () => { if (!name.trim()) return; if (editing === null) addRole(name); else if (editing) updateRole(editing, name); setEditing(undefined) }
  const remove = (role: string) => { const assigned = users.filter(user => user.role === role).length; if (assigned) { window.alert(`Move ${assigned} staff member${assigned === 1 ? '' : 's'} to another role before deleting this role.`); return }; if (window.confirm(`Delete the ${role} role?`)) deleteRole(role) }
  return <><div className="page-heading"><div><p className="muted">Define the roles used across staff and game-zone operations.</p><h2>Role management</h2></div><Button onClick={openCreate}><Plus size={17}/> Add role</Button></div><Card className="table-card"><table><thead><tr><th>Role</th><th>Assigned staff</th><th>Status</th><th>Actions</th></tr></thead><tbody>{roles.map(role => { const assigned = users.filter(user => user.role === role).length; return <tr key={role}><td><b>{role}</b></td><td>{assigned}</td><td><Badge tone="green">Active</Badge></td><td><div className="row-actions"><button className="table-action" onClick={() => openEdit(role)}><Edit3 size={14}/> Edit</button><button className="table-action danger-text" onClick={() => remove(role)}><Trash2 size={14}/> Delete</button></div></td></tr> })}</tbody></table></Card>{editing !== undefined && <Modal title={editing === null ? 'Add role' : 'Edit role'} onClose={() => setEditing(undefined)}><label>Role name<Input autoFocus value={name} onChange={event => setName(event.target.value)} placeholder="e.g. Supervisor"/></label><Button className="full-width" disabled={!name.trim()} onClick={save}>{editing === null ? 'Create role' : 'Update role'}</Button></Modal>}</>
}
