import { useState } from 'react'
import { BarChart3, Check, Circle, Gamepad2, Layers, Pencil, Plus, X } from 'lucide-react'
import { Badge, Button, Card, EmptyState, Input, Modal, Select } from '../ui'
import { useStore } from '../store'
import { EntertainmentGameType, EntertainmentPayment, PaymentMethod } from '../types'
import { formatDate, formatTime, money } from '../utils'

const gameTables = Array.from({ length: 8 }, (_, index) => `Table ${index + 1}`)
const gameTypes: EntertainmentGameType[] = ['Pool', 'PlayStation', 'Both']
const getGameType = (record: EntertainmentPayment): EntertainmentGameType => record.gameType || 'Pool'
const getPoolAmount = (record: EntertainmentPayment) => record.poolAmount ?? (getGameType(record) === 'PlayStation' ? 0 : record.totalAmount)
const getPlayStationAmount = (record: EntertainmentPayment) => record.playStationAmount ?? (getGameType(record) === 'PlayStation' ? record.totalAmount : 0)

export function Entertainment() {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<EntertainmentPayment | null>(null)
  const [attendantFilter, setAttendantFilter] = useState('All attendants')
  const [gameTypeFilter, setGameTypeFilter] = useState('All game types')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const records = useStore(state => state.entertainmentPayments)
  const users = useStore(state => state.users)
  const attendants = users.filter(user => user.role === 'Game Attendant')
  const filtered = records.filter(record => { const created = new Date(record.createdAt); const start = from ? new Date(from) : null; const end = to ? new Date(to) : null; return (attendantFilter === 'All attendants' || record.poolAttendantId === attendantFilter) && (gameTypeFilter === 'All game types' || getGameType(record) === gameTypeFilter) && (!start || created >= start) && (!end || created <= end) })
  const total = filtered.reduce((sum, record) => sum + record.totalAmount, 0)
  const poolTotal = filtered.reduce((sum, record) => sum + getPoolAmount(record), 0)
  const playStationTotal = filtered.reduce((sum, record) => sum + getPlayStationAmount(record), 0)
  const bothTotal = filtered.filter(record => getGameType(record) === 'Both').reduce((sum, record) => sum + record.totalAmount, 0)
  const clearFilters = () => { setAttendantFilter('All attendants'); setGameTypeFilter('All game types'); setFrom(''); setTo('') }
  const hasFilters = attendantFilter !== 'All attendants' || gameTypeFilter !== 'All game types' || Boolean(from || to)
  return <><div className="page-heading"><div><p className="muted">Track pool and game-zone payments alongside the coffee counter.</p><h2>Entertainment</h2></div><Button onClick={() => { setEditing(null); setOpen(true) }}><Plus size={17}/> New game payment</Button></div><div className="payment-stats entertainment-stats"><Card><div className="stat-icon green"><BarChart3/></div><div><span>Total game-zone revenue</span><strong>{money(total)}</strong></div></Card><Card><div className="stat-icon brown"><Circle/></div><div><span>Pool revenue</span><strong>{money(poolTotal)}</strong></div></Card><Card><div className="stat-icon purple"><Gamepad2/></div><div><span>PlayStation revenue</span><strong>{money(playStationTotal)}</strong></div></Card><Card><div className="stat-icon orange"><Layers/></div><div><span>Both games revenue</span><strong>{money(bothTotal)}</strong></div></Card></div><Card className="order-filters entertainment-filters"><div className="filter-header"><div><p className="eyebrow">ENTERTAINMENT FILTERS</p><h3>Find a game payment</h3></div>{hasFilters && <button className="clear-filters" onClick={clearFilters}><X size={14}/> Clear filters</button>}</div><div className="filter-grid"><label><span>Game type</span><Select value={gameTypeFilter} onChange={event => setGameTypeFilter(event.target.value)}><option>All game types</option>{gameTypes.map(type => <option key={type}>{type}</option>)}</Select></label><label><span>Game attendant</span><Select value={attendantFilter} onChange={event => setAttendantFilter(event.target.value)}><option>All attendants</option>{attendants.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}</Select></label><label><span>From date and time</span><Input type="datetime-local" value={from} onChange={event => setFrom(event.target.value)}/></label><label><span>To date and time</span><Input type="datetime-local" min={from || undefined} value={to} onChange={event => setTo(event.target.value)}/></label></div></Card><Card className="table-card"><table><thead><tr><th>Game type</th><th>Table</th><th>Game attendant</th><th>Date</th><th>Payment method</th><th>Total amount</th><th>Status</th><th>Received by</th><th>Actions</th></tr></thead><tbody>{filtered.map(record => <tr key={record.id}><td><Badge tone="brown">{getGameType(record)}</Badge></td><td><b>{record.tableNumber || '—'}</b></td><td>{users.find(user => user.id === record.poolAttendantId)?.name || record.poolAttendant || 'Unknown attendant'}</td><td><b>{formatDate(record.createdAt)}</b><small>{formatTime(record.createdAt)}</small></td><td>{record.paymentMethod}</td><td><b>{money(record.totalAmount)}</b></td><td><Badge tone="green">{record.status}</Badge></td><td>{users.find(user => user.id === record.recordedByUserId)?.name || '—'}</td><td><button className="table-action icon-only" title="Edit payment" aria-label="Edit payment" onClick={() => { setEditing(record); setOpen(true) }}><Pencil size={15}/></button></td></tr>)}</tbody></table>{filtered.length === 0 && <EmptyState title="No game-zone payments found" copy="Try adjusting the filters or record a new payment."/>}</Card>{open && <EntertainmentForm record={editing} onClose={() => { setOpen(false); setEditing(null) }}/>}</>
}

function EntertainmentForm({ record, onClose }: { record: EntertainmentPayment | null; onClose: () => void }) {
  const currentUserId = useStore(state => state.currentUserId)
  const users = useStore(state => state.users)
  const staff = users.filter(user => user.role === 'Game Attendant' && user.active)
  const addEntertainmentPayment = useStore(state => state.addEntertainmentPayment)
  const updateEntertainmentPayment = useStore(state => state.updateEntertainmentPayment)
  const [gameType, setGameType] = useState<EntertainmentGameType>(record ? getGameType(record) : 'Pool')
  const [tableNumber, setTableNumber] = useState(record?.tableNumber || '')
  const [poolAttendantId, setPoolAttendantId] = useState(record?.poolAttendantId || '')
  const [poolAmount, setPoolAmount] = useState(record?.poolAmount !== undefined ? String(record.poolAmount) : record && getGameType(record) !== 'PlayStation' ? String(record.totalAmount) : '')
  const [playStationAmount, setPlayStationAmount] = useState(record?.playStationAmount !== undefined ? String(record.playStationAmount) : record && getGameType(record) === 'PlayStation' ? String(record.totalAmount) : '')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(record?.paymentMethod || 'Cash')
  const totalAmount = gameType === 'Pool' ? Number(poolAmount) : gameType === 'PlayStation' ? Number(playStationAmount) : Number(poolAmount) + Number(playStationAmount)
  const needsTable = gameType !== 'PlayStation'
  const submit = () => { if (!poolAttendantId || !Number(totalAmount) || (needsTable && !tableNumber)) return; const payload = { gameType, tableNumber: needsTable ? tableNumber : undefined, poolAmount: gameType === 'PlayStation' ? 0 : Number(poolAmount), playStationAmount: gameType === 'Pool' ? 0 : Number(playStationAmount), totalAmount, poolAttendantId, paymentMethod }; if (record) updateEntertainmentPayment(record.id, payload); else if (currentUserId) addEntertainmentPayment({ ...payload, recordedByUserId: currentUserId }); onClose() }
  return <Modal title={record ? 'Edit game-zone payment' : 'New game-zone payment'} onClose={onClose}><p className="muted">Entertainment payments are recorded as completed immediately.</p><fieldset className="radio-group"><legend>Game type</legend>{gameTypes.map(type => <label key={type} className="radio-option"><input type="radio" name="game-type" value={type} checked={gameType === type} onChange={() => setGameType(type)}/><span>{type}</span></label>)}</fieldset>{needsTable && <label>Table number<Select value={tableNumber} onChange={event => setTableNumber(event.target.value)}><option value="">Select table</option>{gameTables.map(table => <option key={table} value={table}>{table}</option>)}</Select></label>}<label>Game attendant<Select value={poolAttendantId} onChange={event => setPoolAttendantId(event.target.value)}><option value="">Select game attendant</option>{staff.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}</Select></label>{staff.length === 0 && <p className="form-hint">Add an active staff member with the Game Attendant role first.</p>}<div className={gameType === 'Both' ? 'amount-grid' : undefined}>{gameType !== 'PlayStation' && <label>Pool amount<Input type="number" min="0" value={poolAmount} onChange={event => setPoolAmount(event.target.value)} placeholder="0"/></label>}{gameType !== 'Pool' && <label>PlayStation amount<Input type="number" min="0" value={playStationAmount} onChange={event => setPlayStationAmount(event.target.value)} placeholder="0"/></label>}</div><div className="form-total"><span>Total amount</span><strong>{money(totalAmount || 0)}</strong></div><label>Payment method<Select value={paymentMethod} onChange={event => setPaymentMethod(event.target.value as PaymentMethod)}><option>Cash</option><option>Telebirr</option><option>Bank Transfer</option></Select></label><Button className="full-width" disabled={!poolAttendantId || !Number(totalAmount) || (needsTable && !tableNumber)} onClick={submit}><Check size={16}/> {record ? 'Update payment' : 'Record completed payment'}</Button></Modal>
}
