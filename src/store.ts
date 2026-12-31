import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { seedData } from './data'
import { AppData, AuditEvent, Handover, Order, OrderItem, Payment, PaymentMethod, PaymentState, Product, User } from './types'

const id = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`
const now = () => new Date().toISOString()
const event = (actorId: string, entity: string, action: string, description: string): AuditEvent => ({ id: id('audit'), actorId, entity, action, description, createdAt: now() })

interface Store extends AppData { currentUserId: string | null; login: (email: string) => boolean; logout: () => void; resetDemo: () => void; importData: (data: AppData) => void; addOrder: (order: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>) => void; updateOrder: (id: string, patch: Partial<Order>) => void; cancelOrder: (id: string, reason: string) => void; addPayment: (payment: Omit<Payment, 'id' | 'createdAt' | 'status'> & { status?: PaymentState }) => void; updatePaymentStatus: (id: string, status: PaymentState) => void; addHandover: (handover: Omit<Handover, 'id' | 'createdAt' | 'status'>) => void; saveProduct: (product: Product) => void; toggleProduct: (productId: string) => void; saveUser: (user: User) => void; toggleUser: (userId: string) => void }

const initial = (): AppData => structuredClone(seedData)
export const useStore = create<Store>()(persist((set, get) => ({ ...initial(), currentUserId: null,
  login: (email) => { const user = get().users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.active); if (!user) return false; set({ currentUserId: user.id }); return true },
  logout: () => set({ currentUserId: null }),
  resetDemo: () => set({ ...initial(), currentUserId: get().currentUserId }),
  importData: (data) => set({ ...data }),
  addOrder: (payload) => set(s => { const orderNumber = `ORD-${Math.max(...s.orders.map(o => Number(o.orderNumber.replace('ORD-', ''))), 1000) + 1}`; const order = { ...payload, id: id('order'), orderNumber, createdAt: now(), updatedAt: now() }; return { orders: [order, ...s.orders], audits: [event(s.currentUserId || 'system', 'Order', 'Created', `Created ${orderNumber}`), ...s.audits] } }),
  updateOrder: (orderId, patch) => set(s => ({ orders: s.orders.map(o => o.id === orderId ? { ...o, ...patch, updatedAt: now() } : o) })),
  cancelOrder: (orderId, reason) => set(s => ({ orders: s.orders.map(o => o.id === orderId ? { ...o, status: 'Cancelled', cancelledReason: reason, updatedAt: now() } : o), audits: [event(s.currentUserId || 'system', 'Order', 'Cancelled', `Cancelled ${s.orders.find(o => o.id === orderId)?.orderNumber}: ${reason}`), ...s.audits] })),
  addPayment: (payload) => set(s => { const payment = { ...payload, id: id('payment'), createdAt: now(), status: payload.status || (payload.method === 'Cash' ? 'Confirmed' : 'Pending') } as Payment; return { payments: [payment, ...s.payments], audits: [event(s.currentUserId || 'system', 'Payment', 'Created', `Recorded ${payment.method} payment`), ...s.audits] } }),
  updatePaymentStatus: (paymentId, status) => set(s => ({ payments: s.payments.map(p => p.id === paymentId ? { ...p, status } : p), audits: [event(s.currentUserId || 'system', 'Payment', status, `${status} payment ${paymentId}`), ...s.audits] })),
  addHandover: (payload) => set(s => ({ handovers: [{ ...payload, id: id('handover'), createdAt: now(), status: 'Received' }, ...s.handovers] })),
  saveProduct: (product) => set(s => ({ products: s.products.some(p => p.id === product.id) ? s.products.map(p => p.id === product.id ? product : p) : [product, ...s.products] })),
  toggleProduct: (productId) => set(s => ({ products: s.products.map(p => p.id === productId ? { ...p, active: !p.active } : p) })),
  saveUser: (user) => set(s => ({ users: s.users.some(u => u.id === user.id) ? s.users.map(u => u.id === user.id ? user : u) : [user, ...s.users] })),
  toggleUser: (userId) => set(s => ({ users: s.users.map(u => u.id === userId ? { ...u, active: !u.active } : u) })),
}), { name: 'hearth-bean-demo', storage: createJSONStorage(() => localStorage), partialize: s => ({ ...s, currentUserId: s.currentUserId }) }))

export const getConfirmedTotal = (orderId: string, payments: Payment[]) => payments.filter(p => p.orderId === orderId && p.status === 'Confirmed').reduce((sum, p) => sum + p.amount, 0)
export const getPaymentStatus = (order: Order, payments: Payment[]) => { const paid = getConfirmedTotal(order.id, payments); if (paid === 0) return 'Unpaid'; if (paid < order.total) return 'Partially Paid'; if (paid > order.total) return 'Overpaid'; return 'Paid' }
