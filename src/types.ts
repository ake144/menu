export type Role = string
export type OrderStatus = 'Preparing' | 'Completed' | 'Cancelled'
export type PaymentStatus = 'Unpaid' | 'Partially Paid' | 'Paid' | 'Overpaid'
export type PaymentMethod = 'Cash' | 'Telebirr' | 'Bank Transfer'
export type PaymentState = 'Pending' | 'Confirmed' | 'Rejected' | 'Reversed'
export type EntertainmentStatus = 'Completed'
export type EntertainmentGameType = 'Pool' | 'PlayStation' | 'Both'

export interface User { id: string; name: string; email: string; phone: string; role: Role; avatar: string; active: boolean }
export interface Category { id: string; name: string; description: string; active: boolean }
export interface ProductVariant { id: string; name: string; price: number; active: boolean }
export interface Product { id: string; categoryId: string; name: string; description: string; variants: ProductVariant[]; price: number; active: boolean }
export interface OrderItem { id: string; productId: string; variantId?: string; name: string; variantName?: string; quantity: number; unitPrice: number; lineTotal: number }
export interface Order { id: string; orderNumber: string; waiterId?: string; cashierId: string; items: OrderItem[]; total: number; status: OrderStatus; createdAt: string; updatedAt: string; cancelledReason?: string }
export interface Payment { id: string; orderId: string; amount: number; method: PaymentMethod; status: PaymentState; transactionReference?: string; reportedByWaiterId?: string; recordedByUserId: string; createdAt: string; notes?: string }
export interface EntertainmentPayment { id: string; gameType: EntertainmentGameType; poolAttendantId: string; poolAttendant: string; tableNumber?: string; poolAmount?: number; playStationAmount?: number; totalAmount: number; paymentMethod: PaymentMethod; status: EntertainmentStatus; recordedByUserId: string; createdAt: string; notes?: string }
export interface Handover { id: string; waiterId: string; receivedByUserId: string; amount: number; status: 'Pending' | 'Received'; createdAt: string; notes?: string }
export interface AuditEvent { id: string; actorId: string; entity: string; action: string; description: string; createdAt: string }
export interface AppData { users: User[]; roles: string[]; categories: Category[]; products: Product[]; orders: Order[]; payments: Payment[]; entertainmentPayments: EntertainmentPayment[]; handovers: Handover[]; audits: AuditEvent[] }
