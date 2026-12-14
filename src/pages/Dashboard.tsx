import { useNavigate } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import "./Dashboard.css";
import { FaFileAlt, FaBalanceScale, FaBolt, FaChartPie, FaList, FaArrowDown, FaArrowUp } from "react-icons/fa";
import {
  FaPlus,
  FaUsers,
  FaCalendarAlt,
  FaRupeeSign,
  FaClock,
  FaChevronDown
} from "react-icons/fa";
import { useState, useEffect } from "react";


import useApi from "../hooks/useApi";
type DashboardSummary = {
  total_events: number;
  total_guests: number;
  total_records: number;
  total_amount: number;
  aavel_total: number;
  mukel_total: number;
  difference: number;
};

type EventRecord = {
  id: string;
  guest_name: string;
  date: string;
  event_type: string;
  bride_groom: string | null;
  amount: string;
  select: string;
  pay_later: boolean;
};


const Dashboard = () => {
  const navigate = useNavigate();

  const { Get, GetPaginatedData } = useApi();
  const [loading, setLoading] = useState(true);
  const [todayEvents, setTodayEvents] = useState<EventRecord[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<EventRecord[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [todayPage, setTodayPage] = useState(1);
  const [upcomingPage, setUpcomingPage] = useState(1);
  const [hasMoreToday, setHasMoreToday] = useState(false);
  const [hasMoreUpcoming, setHasMoreUpcoming] = useState(false);
  const [loadingMoreToday, setLoadingMoreToday] = useState(false);
  const [loadingMoreUpcoming, setLoadingMoreUpcoming] = useState(false);

const [summary, setSummary] = useState<DashboardSummary>({
  total_events: 0,
  total_guests: 0,
  total_records: 0,
  total_amount: 0,
  aavel_total: 0,
  mukel_total: 0,
  difference: 0,
});
  const fetchDashboardSummary = async () => {
  try {
    setLoading(true);
    const response = await Get("dashboard");
    //  DEBUG
  
    setSummary({
      total_events: response?.total_events || 0,
      total_guests: response?.total_guests || 0,
      total_records: response?.total_records || 0,
      total_amount: response?.total_amount || 0,
      aavel_total: response?.aavel_total || 0,
      mukel_total: response?.mukel_total || 0,
      difference: response?.difference || 0,
    });
  } catch (error) {
    console.error("Dashboard summary fetch failed ❌", error);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchDashboardSummary();
    Promise.all([fetchTodayEvents(), fetchUpcomingEvents()]).finally(() => setLoadingEvents(false));
  }, []);
const fetchTodayEvents = async () => {
  try {
    const result = await GetPaginatedData("today", { page: 1 });
    setTodayEvents(result.data || []);
    setHasMoreToday(!!result.nextPage);
  } catch (error) {
    console.error("Today API Error ❌", error);
  }
};

const fetchUpcomingEvents = async () => {
  try {
    const result = await GetPaginatedData("upcoming", { page: 1 });
    setUpcomingEvents(result.data || []);
    setHasMoreUpcoming(!!result.nextPage);
  } catch (error) {
    console.error("Upcoming API Error ❌", error);
  }
};

const loadMoreToday = async () => {
  if (!hasMoreToday || loadingMoreToday) return;
  setLoadingMoreToday(true);
  try {
    const result = await GetPaginatedData("today", { page: todayPage + 1 });
    setTodayEvents(prev => [...prev, ...(result.data || [])]);
    setTodayPage(prev => prev + 1);
    setHasMoreToday(!!result.nextPage);
  } catch (error) {
    console.error("Load More Today Error ❌", error);
  } finally {
    setLoadingMoreToday(false);
  }
};

const loadMoreUpcoming = async () => {
  if (!hasMoreUpcoming || loadingMoreUpcoming) return;
  setLoadingMoreUpcoming(true);
  try {
    const result = await GetPaginatedData("upcoming", { page: upcomingPage + 1 });
    setUpcomingEvents(prev => [...prev, ...(result.data || [])]);
    setUpcomingPage(prev => prev + 1);
    setHasMoreUpcoming(!!result.nextPage);
  } catch (error) {
    console.error("Load More Upcoming Error ❌", error);
  } finally {
    setLoadingMoreUpcoming(false);
  }
};

  const money = (value: number | string) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(Number(value) || 0);
  const received = Math.max(0, Number(summary.aavel_total) || 0);
  const paid = Math.max(0, Number(summary.mukel_total) || 0);
  const percent = received + paid ? received / (received + paid) * 100 : 0;
  const metrics = [
    { label: "Total Events", value: summary.total_events, Icon: FaCalendarAlt, tone: "red" },
    { label: "Total Guests", value: summary.total_guests, Icon: FaUsers, tone: "blue" },
    { label: "Total Records", value: summary.total_records, Icon: FaFileAlt, tone: "gold" },
    { label: "Aavel (Received)", value: money(summary.aavel_total), Icon: FaArrowDown, tone: "green" },
    { label: "Mukel (Paid)", value: money(summary.mukel_total), Icon: FaArrowUp, tone: "red" },
    { label: "Difference", value: money(summary.difference), Icon: FaBalanceScale, tone: Number(summary.difference) < 0 ? "red" : "green" },
  ];
  const actions = [
    { label: "New Entry", path: "/add-record", Icon: FaPlus, tone: "red" },
    { label: "Guest Record", path: "/guest-history", Icon: FaUsers, tone: "blue" },
    { label: "Events", path: "/events", Icon: FaCalendarAlt, tone: "green" },
    { label: "Expenses", path: "/expenses", Icon: FaRupeeSign, tone: "purple" },
  ];
  const eventName = (r: EventRecord) => r.event_type === "chandlo" ? "Chandlo" : r.event_type === "marriage" ? "Marriage" : r.event_type;
  const dateLabel = (date: string) => new Date(date.slice(0,10) + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const renderRecords = (items: EventRecord[], upcoming: boolean) => (
    <section className="cbd-panel">
      <h2>{upcoming ? <FaCalendarAlt /> : <FaList />} {upcoming ? "Upcoming Events" : "Today's Transactions"}</h2>
      {loadingEvents ? <p className="cbd-empty">Loading...</p> : !items.length ? <p className="cbd-empty">{upcoming ? "No upcoming events" : "No transactions today"}</p> : (
        <div className="cbd-records">
          <div className="cbd-record cbd-table-head"><span>Guest / Event</span><span>Type</span><span>Amount</span><span>Date</span></div>
          {items.map(r => <div className="cbd-record" key={r.id}>
            <div className="cbd-person"><span className="cbd-person-icon"><FaUsers /></span><div><strong>{r.guest_name}</strong><small>{eventName(r)}{r.bride_groom && ` · ${r.bride_groom}`}</small></div></div>
            <div><span className={`cbd-tag ${r.select === "aavel" ? "green" : "red"}`}>{r.select === "aavel" ? "Aavel" : "Mukel"}</span>{r.pay_later && <small className="cbd-pending"><FaClock /> Pay Later</small>}</div>
            <strong className={r.select === "aavel" ? "cbd-in" : "cbd-out"}>{money(r.amount)}</strong>
            <small>{dateLabel(r.date)}</small>
          </div>)}
        </div>
      )}
      {(upcoming ? hasMoreUpcoming : hasMoreToday) && <button type="button" className="cbd-more" onClick={upcoming ? loadMoreUpcoming : loadMoreToday} disabled={upcoming ? loadingMoreUpcoming : loadingMoreToday}>{(upcoming ? loadingMoreUpcoming : loadingMoreToday) ? "Loading..." : <><FaChevronDown /> Load More</>}</button>}
    </section>
  );
  return <AppLayout title="ChandlaBook" showProfile>
    <div className="cbd">
      <section className="cbd-banner"><div><span>EVENT & GIFT LEDGER</span><h1>ChandlaBook</h1><p>Your personal ledger for Chandlo & Marriage events</p></div><div className="cbd-banner-art" aria-hidden="true">❋</div></section>
      <div className="cbd-metrics">{metrics.map(({label,value,Icon,tone}) => <div className={`cbd-metric ${tone}`} key={label}><Icon /><small>{label}</small><strong>{loading ? "—" : value}</strong></div>)}</div>
      <div className="cbd-middle">
        <section className="cbd-panel"><h2><FaBolt /> Quick Actions</h2><div className="cbd-actions">{actions.map(({label,path,Icon,tone}) => <button type="button" className={`cbd-action ${tone}`} key={path} onClick={() => navigate(path)}><span><Icon /></span>{label}</button>)}</div></section>
        <section className="cbd-panel"><h2><FaChartPie /> Amount Overview</h2><div className="cbd-chart"><div className="cbd-donut" role="img" aria-label={`Received ${Math.round(percent)} percent`} style={{background: received + paid ? `conic-gradient(#16a36a 0% ${percent}%, #dc3545 ${percent}% 100%)` : "#e5e7eb"}}><div><strong>{loading ? "—" : money(summary.total_amount)}</strong><small>Total Amount</small></div></div><div className="cbd-legend"><div><i className="green-dot"/> <span>Aavel (Received)<strong>{money(received)} ({Math.round(percent)}%)</strong></span></div><div><i className="red-dot"/> <span>Mukel (Paid)<strong>{money(paid)} ({received + paid ? 100 - Math.round(percent) : 0}%)</strong></span></div></div></div></section>
      </div>
      <div className="cbd-bottom">{renderRecords(todayEvents,false)}{renderRecords(upcomingEvents,true)}</div>
    </div>
  </AppLayout>;
};
export default Dashboard;
