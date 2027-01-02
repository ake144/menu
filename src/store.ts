import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { seedData } from './data'
import { AppData, AuditEvent, Category, EntertainmentPayment, Handover, Order, OrderItem, Payment, PaymentMethod, PaymentState, Product, User } from './types'

const id = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`
const now = () => new Date().toISOString()
const event = (actorId: string, entity: string, action: string, description: string): AuditEvent => ({ id: id('audit'), actorId, entity, action, description, createdAt: now() })

interface Store extends AppData { currentUserId: string | null; login: (email: string) => boolean; logout: () => void; resetDemo: () => void; importData: (data: AppData) => void; addOrder: (order: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>) => void; updateOrder: (id: string, patch: Partial<Order>) => void; cancelOrder: (id: string, reason: string) => void; addPayment: (payment: Omit<Payment, 'id' | 'createdAt' | 'status'> & { status?: PaymentState }) => void; updatePaymentStatus: (id: string, status: PaymentState) => void; addEntertainmentPayment: (payment: Omit<EntertainmentPayment, 'id' | 'createdAt' | 'status' | 'poolAttendant'>) => void; updateEntertainmentPayment: (id: string, patch: Partial<EntertainmentPayment>) => void; addHandover: (handover: Omit<Handover, 'id' | 'createdAt' | 'status'>) => void; saveProduct: (product: Product) => void; toggleProduct: (productId: string) => void; saveCategory: (category: Category) => void; toggleCategory: (categoryId: string) => void; saveUser: (user: User) => void; toggleUser: (userId: string) => void; deleteUser: (userId: string) => void; addRole: (role: string) => void; updateRole: (role: string, nextRole: string) => void; deleteRole: (role: string) => void }

const initial = (): AppData => structuredClone(seedData)
export const useStore = create<Store>()(persist((set, get) => ({ ...initial(), currentUserId: null,
  login: (email) => { const user = get().users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.active); if (!user) return false; set({ currentUserId: user.id }); return true },
  logout: () => set({ currentUserId: null }),
  resetDemo: () => set({ ...initial(), currentUserId: get().currentUserId }),
  importData: (data) => set({ ...data }),
  addOrder: (payload) => set(s => { const orderNumber = `ORD-${Math.max(...s.orders.map(o => Number(o.orderNumber.replace('ORD-', ''))), 1000) + 1}`; const order = { ...payload, id: id('order'), orderNumber, createdAt: now(), updatedAt: now() }; return { orders: [order, ...s.orders], audits: [event(s.currentUserId || 'system', 'Order', 'Created', `Created ${orderNumber}`), ...s.audits] } }),
  updateOrder: (orderId, patch) => set(s => ({ orders: s.orders.map(o => o.id === orderId ? { ...o, ...patch, updatedAt: now() } : o) })),
  cancelOrder: (orderId, reason) => set(s => ({ orders: s.orders.map(o => o.id === orderId ? { ...o, status: 'Cancelled', cancelledReason: reason, updatedAt: now() } : o), audits: [event(s.currentUserId || 'system', 'Order', 'Cancelled', `Cancelled ${s.orders.find(o => o.id === orderId)?.orderNumber}: ${reason}`), ...s.audits] })),
  addPayment: (payload) => set(s => {
    const payment = { ...payload, id: id('payment'), createdAt: now(), status: 'Confirmed' } as Payment
    const payments = [payment, ...s.payments]
    const order = s.orders.find(item => item.id === payment.orderId)
    const confirmedTotal = payments.filter(item => item.orderId === payment.orderId && item.status === 'Confirmed').reduce((sum, item) => sum + item.amount, 0)
    const completed = order && order.status !== 'Cancelled' && confirmedTotal >= order.total
    const nextStatus: Order['status'] = completed ? 'Completed' : 'Preparing'
    const orders = order && order.status !== 'Cancelled' ? s.orders.map(item => item.id === order.id ? { ...item, status: nextStatus, updatedAt: now() } : item) : s.orders
    const auditEvents = [event(s.currentUserId || 'system', 'Payment', 'Created', `Recorded ${payment.method} payment`), ...s.audits]
    if (completed) auditEvents.unshift(event(s.currentUserId || 'system', 'Order', 'Completed', `Completed ${order.orderNumber} after full payment`))
    return { payments, orders, audits: auditEvents }
  }),
  updatePaymentStatus: (paymentId, status) => set(s => {
    const payment = s.payments.find(item => item.id === paymentId)
    const payments = s.payments.map(item => item.id === paymentId ? { ...item, status } : item)
    const order = payment && s.orders.find(item => item.id === payment.orderId)
    const confirmedTotal = payment ? payments.filter(item => item.orderId === payment.orderId && item.status === 'Confirmed').reduce((sum, item) => sum + item.amount, 0) : 0
    const completed = order && order.status !== 'Cancelled' && confirmedTotal >= order.total
    const nextStatus: Order['status'] = completed ? 'Completed' : 'Preparing'
    const orders = order && order.status !== 'Cancelled' ? s.orders.map(item => item.id === order.id ? { ...item, status: nextStatus, updatedAt: now() } : item) : s.orders
    const auditEvents = [event(s.currentUserId || 'system', 'Payment', status, `${status} payment ${paymentId}`), ...s.audits]
    if (completed && order) auditEvents.unshift(event(s.currentUserId || 'system', 'Order', 'Completed', `Completed ${order.orderNumber} after payment verification`))
    return { payments, orders, audits: auditEvents }
  }),
  addEntertainmentPayment: (payload) => set(s => { const entertainmentPayment: EntertainmentPayment = { ...payload, poolAttendant: s.users.find(user => user.id === payload.poolAttendantId)?.name || 'Unknown attendant', id: id('game-payment'), createdAt: now(), status: 'Completed' }; return { entertainmentPayments: [entertainmentPayment, ...s.entertainmentPayments], audits: [event(s.currentUserId || 'system', 'Entertainment', 'Completed', `Recorded game-zone payment of ${entertainmentPayment.totalAmount}`), ...s.audits] } }),
  updateEntertainmentPayment: (paymentId, patch) => set(s => ({ entertainmentPayments: s.entertainmentPayments.map(payment => { if (payment.id !== paymentId) return payment; const next = { ...payment, ...patch, status: 'Completed' as const }; return patch.poolAttendantId ? { ...next, poolAttendant: s.users.find(user => user.id === patch.poolAttendantId)?.name || 'Unknown attendant' } : next }), audits: [event(s.currentUserId || 'system', 'Entertainment', 'Updated', `Updated game-zone payment ${paymentId}`), ...s.audits] })),
  addHandover: (payload) => set(s => ({ handovers: [{ ...payload, id: id('handover'), createdAt: now(), status: 'Received' }, ...s.handovers] })),
  saveProduct: (product) => set(s => ({ products: s.products.some(p => p.id === product.id) ? s.products.map(p => p.id === product.id ? product : p) : [product, ...s.products] })),
  toggleProduct: (productId) => set(s => ({ products: s.products.map(p => p.id === productId ? { ...p, active: !p.active } : p) })),
  saveCategory: (category) => set(s => ({ categories: s.categories.some(c => c.id === category.id) ? s.categories.map(c => c.id === category.id ? category : c) : [...s.categories, category] })),
  toggleCategory: (categoryId) => set(s => ({ categories: s.categories.map(c => c.id === categoryId ? { ...c, active: !c.active } : c) })),
  saveUser: (user) => set(s => ({ users: s.users.some(u => u.id === user.id) ? s.users.map(u => u.id === user.id ? user : u) : [user, ...s.users] })),
  toggleUser: (userId) => set(s => ({ users: s.users.map(u => u.id === userId ? { ...u, active: !u.active } : u) })),
  deleteUser: (userId) => set(s => ({ users: s.users.filter(user => user.id !== userId) })),
  addRole: (role) => set(s => { const value = role.trim(); return value && !s.roles.some(item => item.toLowerCase() === value.toLowerCase()) ? { roles: [...s.roles, value] } : {} }),
  updateRole: (role, nextRole) => set(s => { const value = nextRole.trim(); if (!value || s.roles.some(item => item !== role && item.toLowerCase() === value.toLowerCase())) return {}; return { roles: s.roles.map(item => item === role ? value : item), users: s.users.map(user => user.role === role ? { ...user, role: value } : user) } }),
  deleteRole: (role) => set(s => s.users.some(user => user.role === role) ? {} : { roles: s.roles.filter(item => item !== role) }),
}), { name: 'hearth-bean-demo', storage: createJSONStorage(() => localStorage), partialize: s => ({ ...s, currentUserId: s.currentUserId }), merge: (persistedState, currentState) => { const persisted = persistedState as Partial<Store>; const merged = { ...currentState, ...persisted }; return { ...merged, roles: merged.roles?.length ? merged.roles : initial().roles, users: merged.users.map(user => ({ ...user, phone: user.phone || '', role: user.role === 'Pool Attendant' ? 'Game Attendant' : user.role })) } } }))

export const getConfirmedTotal = (orderId: string, payments: Payment[]) => payments.filter(p => p.orderId === orderId && p.status === 'Confirmed').reduce((sum, p) => sum + p.amount, 0)
export const getPaymentStatus = (order: Order, payments: Payment[]) => { const paid = getConfirmedTotal(order.id, payments); if (paid === 0) return 'Unpaid'; if (paid < order.total) return 'Partially Paid'; if (paid > order.total) return 'Overpaid'; return 'Paid' }
