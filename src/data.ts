import { AppData } from './types'

export const seedData: AppData = {
  users: [
    { id: 'u-admin', name: 'Mekdes Alemu', email: 'admin@hearthbean.local', phone: '+251 911 234 567', role: 'Administrator', avatar: 'MA', active: true },
    { id: 'u-cashier', name: 'Samuel Bekele', email: 'cashier@hearthbean.local', phone: '+251 922 345 678', role: 'Cashier', avatar: 'SB', active: true },
    { id: 'u-hanna', name: 'Hanna Tesfaye', email: 'hanna@hearthbean.local', phone: '+251 933 456 789', role: 'Waiter', avatar: 'HT', active: true },
    { id: 'u-dawit', name: 'Dawit Girma', email: 'dawit@hearthbean.local', phone: '+251 944 567 890', role: 'Waiter', avatar: 'DG', active: true },
    { id: 'u-yonas', name: 'Yonas Abebe', email: 'yonas@hearthbean.local', phone: '+251 955 678 901', role: 'Game Attendant', avatar: 'YA', active: true },
  ],
  roles: ['Administrator', 'Cashier', 'Waiter', 'Chief', 'Game Attendant'],
  categories: [
    { id: 'cat-coffee', name: 'Coffee', description: 'Espresso-based drinks and house coffee', active: true },
    { id: 'cat-tea', name: 'Tea & More', description: 'Warm teas and refreshing drinks', active: true },
    { id: 'cat-bites', name: 'Small Bites', description: 'Fresh pastries and snacks', active: true },
  ],
  products: [
    { id: 'p-macchiato', categoryId: 'cat-coffee', name: 'Macchiato', description: 'Bold espresso finished with silky foam', price: 85, active: true, variants: [{ id: 'v-single', name: 'Single', price: 85, active: true }, { id: 'v-double', name: 'Double', price: 120, active: true }] },
    { id: 'p-jebena', categoryId: 'cat-coffee', name: 'Jebena Coffee', description: 'Traditional Ethiopian coffee ceremony pot', price: 180, active: true, variants: [] },
    { id: 'p-latte', categoryId: 'cat-coffee', name: 'Café Latte', description: 'Espresso with steamed milk', price: 140, active: true, variants: [{ id: 'v-regular', name: 'Regular', price: 140, active: true }, { id: 'v-large', name: 'Large', price: 175, active: true }] },
    { id: 'p-tea', categoryId: 'cat-tea', name: 'Spiced Tea', description: 'Black tea with cardamom and cinnamon', price: 70, active: true, variants: [] },
    { id: 'p-water', categoryId: 'cat-tea', name: 'Mineral Water', description: 'Chilled bottled water', price: 35, active: true, variants: [] },
    { id: 'p-croissant', categoryId: 'cat-bites', name: 'Butter Croissant', description: 'Flaky, oven-fresh pastry', price: 95, active: true, variants: [] },
  ],
  orders: [
    { id: 'o-1007', orderNumber: 'ORD-1007', waiterId: 'u-hanna', cashierId: 'u-cashier', items: [{ id: 'oi-1007', productId: 'p-jebena', name: 'Jebena Coffee', quantity: 1, unitPrice: 180, lineTotal: 180 }, { id: 'oi-1007b', productId: 'p-croissant', name: 'Butter Croissant', quantity: 2, unitPrice: 95, lineTotal: 190 }], total: 370, status: 'Completed', createdAt: '2026-12-31T08:40:00+03:00', updatedAt: '2026-12-31T09:10:00+03:00' },
    { id: 'o-1008', orderNumber: 'ORD-1008', waiterId: 'u-dawit', cashierId: 'u-cashier', items: [{ id: 'oi-1008', productId: 'p-latte', variantId: 'v-large', name: 'Café Latte', variantName: 'Large', quantity: 2, unitPrice: 175, lineTotal: 350 }], total: 350, status: 'Preparing', createdAt: '2026-12-31T09:05:00+03:00', updatedAt: '2026-12-31T09:15:00+03:00' },
    { id: 'o-1009', orderNumber: 'ORD-1009', waiterId: 'u-hanna', cashierId: 'u-cashier', items: [{ id: 'oi-1009', productId: 'p-macchiato', variantId: 'v-double', name: 'Macchiato', variantName: 'Double', quantity: 1, unitPrice: 120, lineTotal: 120 }, { id: 'oi-1009b', productId: 'p-tea', name: 'Spiced Tea', quantity: 1, unitPrice: 70, lineTotal: 70 }], total: 190, status: 'Preparing', createdAt: '2026-12-31T09:28:00+03:00', updatedAt: '2026-12-31T09:28:00+03:00' },
    { id: 'o-1006', orderNumber: 'ORD-1006', waiterId: 'u-dawit', cashierId: 'u-cashier', items: [{ id: 'oi-1006', productId: 'p-macchiato', variantId: 'v-single', name: 'Macchiato', variantName: 'Single', quantity: 2, unitPrice: 85, lineTotal: 170 }], total: 170, status: 'Completed', createdAt: '2026-12-30T16:20:00+03:00', updatedAt: '2026-12-30T16:48:00+03:00' },
  ],
  payments: [
    { id: 'pay-1007', orderId: 'o-1007', amount: 370, method: 'Cash', status: 'Confirmed', reportedByWaiterId: 'u-hanna', recordedByUserId: 'u-cashier', createdAt: '2026-12-31T09:09:00+03:00' },
    { id: 'pay-1008', orderId: 'o-1008', amount: 350, method: 'Telebirr', status: 'Confirmed', reportedByWaiterId: 'u-dawit', recordedByUserId: 'u-cashier', transactionReference: 'TB-846291', createdAt: '2026-12-31T09:18:00+03:00' },
    { id: 'pay-1006', orderId: 'o-1006', amount: 170, method: 'Cash', status: 'Confirmed', reportedByWaiterId: 'u-dawit', recordedByUserId: 'u-cashier', createdAt: '2026-12-30T16:45:00+03:00' },
  ],
  entertainmentPayments: [],
  handovers: [{ id: 'h-1007', waiterId: 'u-hanna', receivedByUserId: 'u-cashier', amount: 370, status: 'Received', createdAt: '2026-12-31T09:12:00+03:00' }],
  audits: [{ id: 'a-1', actorId: 'u-cashier', entity: 'Payment', action: 'Created', description: 'Recorded cash payment for ORD-1007', createdAt: '2026-12-31T09:09:00+03:00' }, { id: 'a-2', actorId: 'u-cashier', entity: 'Order', action: 'Created', description: 'Created ORD-1009 for Hanna Tesfaye', createdAt: '2026-12-31T09:28:00+03:00' }],
}
