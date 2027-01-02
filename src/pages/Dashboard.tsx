import { ReactNode, useMemo, useState } from "react";
import {
  ArrowUpRight,
  ClipboardList,
  CreditCard,
  DollarSign,
  MoreHorizontal,
  Plus,
  WalletCards,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card, Badge, Button, Select } from "../ui";
import { getConfirmedTotal, getPaymentStatus, useStore } from "../store";
import { formatTime, money } from "../utils";

type Timeframe = "Today" | "This week" | "This month" | "All time";
const dateKey = (value: string | Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Addis_Ababa" }).format(
    new Date(value),
  );
const rangeStart = (timeframe: Timeframe) => {
  if (timeframe === "All time") return null;
  const today = new Date(`${dateKey(new Date())}T12:00:00+03:00`);
  if (timeframe === "This month")
    return new Date(today.getFullYear(), today.getMonth(), 1, 12);
  const days = timeframe === "This week" ? 6 : 0;
  today.setDate(today.getDate() - days);
  return today;
};

export function Dashboard() {
  const navigate = useNavigate();
  const [timeframe, setTimeframe] = useState<Timeframe>("Today");
  const { orders, payments, entertainmentPayments, users, audits } = useStore();
  const start = rangeStart(timeframe);
  const filteredOrders = orders.filter((order) => {
    if (!start) return true;
    return new Date(order.createdAt) >= start;
  });
  const filteredPayments = payments.filter((payment) => {
    if (!start) return true;
    return new Date(payment.createdAt) >= start;
  });
  const filteredEntertainment = entertainmentPayments.filter((payment) => {
    if (!start) return true;
    return new Date(payment.createdAt) >= start;
  });
  const sales = filteredOrders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, order) => sum + order.total, 0);
  const paid = filteredOrders.filter(
    (order) => getPaymentStatus(order, payments) === "Paid",
  ).length;
  const due = filteredOrders.reduce(
    (sum, order) =>
      sum + Math.max(0, order.total - getConfirmedTotal(order.id, payments)),
    0,
  );
  const confirmed = filteredPayments
    .filter((p) => p.status === "Confirmed")
    .reduce((sum, payment) => sum + payment.amount, 0);
  const entertainmentSales = filteredEntertainment.reduce(
    (sum, payment) => sum + payment.totalAmount,
    0,
  );
  const entertainmentByMethod = (method: "Cash" | "Telebirr" | "Bank Transfer") =>
    filteredEntertainment
      .filter((payment) => payment.paymentMethod === method)
      .reduce((sum, payment) => sum + payment.totalAmount, 0);
  const waiterRows = users
    .filter((u) => u.role === "Waiter")
    .map((waiter) => {
      const ownOrders = filteredOrders.filter(
        (order) => order.waiterId === waiter.id,
      );
      return {
        ...waiter,
        orders: ownOrders,
        value: ownOrders.reduce((sum, order) => sum + order.total, 0),
      };
    });
  const activity = audits
    .filter((audit) => !start || new Date(audit.createdAt) >= start)
    .slice(0, 4);
  const chart = useMemo(() => {
    const buckets =
      timeframe === "Today"
        ? ["Morning", "Afternoon", "Evening"]
        : timeframe === "This week"
          ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
          : timeframe === "This month"
            ? ["Week 1", "Week 2", "Week 3", "Week 4"]
            : ["Earlier", "Recent"];
    const values = buckets.map((_, index) =>
      filteredOrders
        .filter((order) => {
          const day = new Date(order.createdAt).getDate();
          if (timeframe === "Today")
            return (
              index ===
              (new Date(order.createdAt).getHours() < 12
                ? 0
                : new Date(order.createdAt).getHours() < 17
                  ? 1
                  : 2)
            );
          if (timeframe === "This week")
            return (new Date(order.createdAt).getDay() + 6) % 7 === index;
          if (timeframe === "This month")
            return Math.min(3, Math.floor((day - 1) / 7)) === index;
          return index === 1;
        })
        .reduce((sum, order) => sum + order.total, 0),
    );
    return { buckets, values, max: Math.max(...values, 1) };
  }, [filteredOrders, timeframe]);
  const label =
    timeframe === "Today"
      ? "Today's"
      : timeframe === "All time"
        ? "All-time"
        : timeframe;
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="muted">{timeframe} · Bole branch</p>
          <h2>{label} at a glance</h2>
        </div>
        <div className="heading-actions">
          <Select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value as Timeframe)}
          >
            <option>Today</option>
            <option>This week</option>
            <option>This month</option>
            <option>All time</option>
          </Select>
          <Button className="text-xs" onClick={() => navigate("/orders?new=true")}>
            <Plus size={17} /> New order
          </Button>
        </div>
      </div>
      <div className="metric-grid">
        <Metric
          label={`${label} sales`}
          value={money(sales)}
          change={`${filteredOrders.length} orders`}
          icon={<DollarSign />}
          tone="brown"
        />
        <Metric
          label="Orders"
          value={filteredOrders.length.toString().padStart(2, "0")}
          change={`${timeframe} volume`}
          icon={<ClipboardList />}
          tone="orange"
        />
        <Metric
          label="Confirmed payments"
          value={money(confirmed)}
          change={`${paid} fully paid`}
          icon={<CreditCard />}
          tone="green"
        />
        <Metric
          label="Outstanding"
          value={money(due)}
          change={due ? "Needs attention" : "All clear"}
          icon={<WalletCards />}
          tone="purple"
        />
      </div>
      <div className="section-heading entertainment-heading">
        <div>
          <p className="eyebrow">{timeframe.toUpperCase()} ENTERTAINMENT</p>
          <h3>Game zone performance</h3>
        </div>
        <button className="text-button" onClick={() => navigate("/entertainment")}>
          View entertainment <ArrowUpRight size={15} />
        </button>
      </div>
      <div className="dashboard-grid entertainment-dashboard-grid">
        <Card className="entertainment-overview-card">
          <div className="card-heading">
            <div>
              <p className="eyebrow">GAME ZONE SALES</p>
              <h3>{money(entertainmentSales)}</h3>
            </div>
            <Badge tone="green">{filteredEntertainment.length} completed</Badge>
          </div>
          <div className="entertainment-methods">
            <div><span>Cash</span><b>{money(entertainmentByMethod("Cash"))}</b></div>
            <div><span>Telebirr</span><b>{money(entertainmentByMethod("Telebirr"))}</b></div>
            <div><span>Bank transfer</span><b>{money(entertainmentByMethod("Bank Transfer"))}</b></div>
          </div>
        </Card>
        <Card className="activity-card">
          <div className="card-heading">
            <div>
              <p className="eyebrow">RECENT GAME ZONE</p>
              <h3>Entertainment payments</h3>
            </div>
          </div>
          <div className="activity-list">
            {filteredEntertainment.slice(0, 4).map((payment) => (
              <div className="activity" key={payment.id}>
                <div className="activity-icon"><CreditCard size={15} /></div>
                <div>
                  <b>{payment.tableNumber || "Game table"} <span>{payment.paymentMethod}</span></b>
                  <p>{users.find((user) => user.id === payment.poolAttendantId)?.name || payment.poolAttendant || "Unknown attendant"} · {money(payment.totalAmount)}</p>
                  <small>{formatTime(payment.createdAt)}</small>
                </div>
              </div>
            ))}
            {!filteredEntertainment.length && <p className="muted">No entertainment sales in this timeframe.</p>}
          </div>
        </Card>
      </div>
      <div className="dashboard-grid">
        <Card className="sales-card">
          <div className="card-heading">
            <div>
              <p className="eyebrow">REVENUE FLOW</p>
              <h3>Sales overview</h3>
            </div>
            <span className="chart-period">{timeframe}</span>
          </div>
          <div className="bar-chart">
            {chart.values.map((value, index) => (
              <div className="bar-column" key={chart.buckets[index]}>
                <span className="bar-value">
                  {value ? money(value).replace(" ETB", "") : "—"}
                </span>
                <div className="bar-track">
                  <span
                    style={{
                      height: `${Math.max(value ? 12 : 3, (value / chart.max) * 100)}%`,
                    }}
                  />
                </div>
                <small>{chart.buckets[index]}</small>
              </div>
            ))}
          </div>
        </Card>
        <Card className="activity-card">
          <div className="card-heading">
            <div>
              <p className="eyebrow">LIVE FEED</p>
              <h3>Recent activity</h3>
            </div>
            <button className="icon-button">
              <MoreHorizontal size={18} />
            </button>
          </div>
          <div className="activity-list">
            {activity.map((audit) => (
              <div className="activity" key={audit.id}>
                <div className="activity-icon">
                  <CreditCard size={15} />
                </div>
                <div>
                  <b>
                    {audit.action} <span>{audit.entity.toLowerCase()}</span>
                  </b>
                  <p>{audit.description}</p>
                  <small>{formatTime(audit.createdAt)}</small>
                </div>
              </div>
            ))}
            {!activity.length && (
              <p className="muted">No activity in this timeframe.</p>
            )}
          </div>
        </Card>
      </div>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{timeframe.toUpperCase()} SERVICE</p>
          <h3>Waiter performance</h3>
        </div>
        {users.some((user) => user.role === "Administrator") && (
          <button className="text-button" onClick={() => navigate("/staff")}>
            View staff <ArrowUpRight size={15} />
          </button>
        )}
      </div>
      <Card className="table-card">
        <table>
          <thead>
            <tr>
              <th>Team member</th>
              <th>Orders</th>
              <th>Sales value</th>
              <th>Collection status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {waiterRows.map((waiter) => (
              <tr key={waiter.id}>
                <td>
                  <div className="person">
                    <div className="avatar avatar-small">{waiter.avatar}</div>
                    <div>
                      <b>{waiter.name}</b>
                      <small>Waiter</small>
                    </div>
                  </div>
                </td>
                <td>{waiter.orders.length}</td>
                <td>
                  <b>{money(waiter.value)}</b>
                </td>
                <td>
                  <Badge tone={waiter.orders.length ? "green" : "neutral"}>
                    {waiter.orders.length ? "On track" : "No orders yet"}
                  </Badge>
                </td>
                <td>
                  <button className="icon-button">
                    <MoreHorizontal size={17} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}

function Metric({
  label,
  value,
  change,
  icon,
  tone,
}: {
  label: string;
  value: string;
  change: string;
  icon: ReactNode;
  tone: string;
}) {
  return (
    <Card className="metric">
      <div className={`metric-icon ${tone}`}>{icon}</div>
      <div className="metric-info">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{change}</small>
      </div>
    </Card>
  );
}
