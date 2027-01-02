import { useState } from 'react'
import { Check, CreditCard, X } from 'lucide-react'
import { Button, Input, Modal, Select, Badge } from '../ui'
import { getConfirmedTotal, getPaymentStatus, useStore } from '../store'
import { PaymentMethod } from '../types'
import { formatDate, formatTime, money } from '../utils'

export function OrderDetailEnhanced({ orderId, onClose }: { orderId: string; onClose: () => void }) {
  const order = useStore(state => state.orders.find(item => item.id === orderId))
  const payments = useStore(state => state.payments)
  const users = useStore(state => state.users)
  const cancelOrder = useStore(state => state.cancelOrder)
  const [paymentOpen, setPaymentOpen] = useState(false)
  if (!order) return null
  const paid = getConfirmedTotal(order.id, payments)
  const paymentStatus = getPaymentStatus(order, payments)
  const cancel = () => { const reason = window.prompt('Cancellation reason'); if (reason) { cancelOrder(order.id, reason); onClose() } }
  const waiterName = users.find(user => user.id === order.waiterId)?.name || 'Direct cashier'
  const cashierName = users.find(user => user.id === order.cashierId)?.name || 'Assigned cashier'
  return <><Modal title={order.orderNumber} onClose={onClose}><div className="detail-action-bar"><div><span className="detail-action-label">Order progress</span><p className="muted">Status updates automatically from payment</p></div><Button onClick={() => setPaymentOpen(true)} disabled={paymentStatus === 'Paid' || order.status === 'Cancelled'}><CreditCard size={15}/> Collect payment</Button></div><div className="detail-summary"><div><span>Order total</span><strong>{money(order.total)}</strong></div><div><span>Confirmed</span><strong>{money(paid)}</strong></div><div><span>Balance due</span><strong className={order.total - paid > 0 ? 'text-red' : ''}>{money(Math.max(0, order.total - paid))}</strong></div></div><div className="detail-meta"><span>Waiter <b>{waiterName}</b></span><span>Cashier <b>{cashierName}</b></span><span>Created <b>{formatDate(order.createdAt)} at {formatTime(order.createdAt)}</b></span><span>Status <Badge tone={order.status === 'Completed' ? 'green' : order.status === 'Cancelled' ? 'red' : 'blue'}>{order.status}</Badge></span><span>Payment <Badge tone={paymentStatus === 'Paid' ? 'green' : paymentStatus === 'Unpaid' ? 'red' : 'amber'}>{paymentStatus}</Badge></span></div><div className="detail-section"><p className="eyebrow">ORDER ITEMS</p>{order.items.map(item => <div className="form-line" key={item.id}><div><b>{item.name}</b><small>{item.variantName || 'Regular'} · {money(item.unitPrice)}</small></div><span>× {item.quantity}</span><b>{money(item.lineTotal)}</b></div>)}</div><div className="detail-section"><p className="eyebrow">PAYMENT HISTORY</p>{payments.filter(payment => payment.orderId === order.id).map(payment => <div className="form-line" key={payment.id}><div><b>{payment.method}</b><small>{payment.transactionReference || 'No reference'} · {formatTime(payment.createdAt)}</small></div><Badge tone={payment.status === 'Confirmed' ? 'green' : payment.status === 'Rejected' ? 'red' : 'amber'}>{payment.status}</Badge><b>{money(payment.amount)}</b></div>)}{!payments.some(payment => payment.orderId === order.id) && <p className="muted">No payments recorded yet.</p>}</div><div className="detail-footer-actions">{order.status === 'Preparing' && <Button variant="danger" onClick={cancel}><X size={14}/> Cancel order</Button>}</div></Modal>{paymentOpen && <ReceivePaymentModal orderId={order.id} onClose={() => setPaymentOpen(false)}/>}</>
}

function ReceivePaymentModal({ orderId, onClose }: { orderId: string; onClose: () => void }) {
  const order = useStore(state => state.orders.find(item => item.id === orderId))
  const payments = useStore(state => state.payments)
  const users = useStore(state => state.users)
  const currentUserId = useStore(state => state.currentUserId)
  const addPayment = useStore(state => state.addPayment)
  const [method, setMethod] = useState<PaymentMethod>('Cash')
  const [notes, setNotes] = useState('')
  if (!order) return null
  const balance = Math.max(0, order.total - getConfirmedTotal(order.id, payments))
  const waiterName = users.find(user => user.id === order.waiterId)?.name || 'Direct cashier'
  const cashierName = users.find(user => user.id === order.cashierId)?.name || 'Assigned cashier'
  const submit = () => { if (!balance || !currentUserId) return; addPayment({ orderId, amount: balance, method, reportedByWaiterId: order.waiterId, recordedByUserId: currentUserId, notes: notes.trim() || undefined }); onClose() }
  return <Modal title="Collect payment" onClose={onClose}><div className="payment-order-context"><div><span>{order.orderNumber}</span><small>Amount collected from this order</small></div><b>{money(balance)}</b></div><div className="payment-readonly-grid"><div><span>Waiter</span><b>{waiterName}</b></div><div><span>Cashier</span><b>{cashierName}</b></div></div><label>Payment method<Select value={method} onChange={event => setMethod(event.target.value as PaymentMethod)}><option>Cash</option><option>Telebirr</option><option>Bank Transfer</option></Select></label><label>Additional notes <Input value={notes} onChange={event => setNotes(event.target.value)} placeholder="Optional note"/></label><Button className="full-width" disabled={!balance} onClick={submit}><Check size={16}/> Collect payment · {money(balance)}</Button></Modal>
}
