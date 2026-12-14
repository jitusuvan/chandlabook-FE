import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import useApi from "../hooks/useApi";
import AuthContext from "../contexts/AuthContext";
import {
  FaChartLine,
  FaHeart,
  FaFire,
  FaCalendarAlt, FaCalendarPlus, FaEnvelope, FaSearch, FaPlus,
  FaEdit,
  FaTrash,
} from "react-icons/fa";
import "./EventsList.css";
import Swal from "sweetalert2";
import { toast } from "react-hot-toast";

interface Event {
  id: string;
  name: string;
  date: string;
  event_type: string;
  select_type: string;
  bride_groom_name?: string;
  total_amount?: number;
  created_at: string;
}

const EventsList = () => {
  const navigate = useNavigate();
  const { GetPaginatedData, Delete, Patch } = useApi();
  const { authToken } = useContext(AuthContext) || {};
  const [events, setEvents] = useState<Event[]>([]);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [nextPage, setNextPage] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);

  const fetchEvents = async (isLoadMore = false) => {
    try {
      if (!isLoadMore) {
        setLoading(true);
        setEvents([]);
        setFailed(false);
        setNextPage(null);
        setHasMore(false);
      } else {
        setLoadingMore(true);
      }

      let result;
      if (isLoadMore && nextPage) {
        // Use the full URL for next page
        const response = await fetch(nextPage, {
          headers: {
            Authorization: `Bearer ${authToken?.access}`,
          },
        });
        if (!response.ok) throw new Error("Unable to load events");
        result = await response.json();
        result = {
          data: result.results,
          nextPage: result.next,
        };
      } else {
        result = await GetPaginatedData("events", {
          search: searchQuery.trim(),
        });
      }

      if (isLoadMore) {
        setEvents((prev) => [...prev, ...(result.data || [])]);
      } else {
        setEvents(result.data || []);

      }

      setNextPage(result.nextPage);
      setHasMore(!!result.nextPage);
    } catch (error) {
      console.error("Failed to fetch events", error);
      if (!isLoadMore) { setEvents([]); setFailed(true); }
      else toast.error("Unable to load more events");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const loadMoreEvents = () => {
    if (hasMore && !loadingMore) {
      fetchEvents(true);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [searchQuery]);

  const handleEdit = async (event: Event) => {
    const escapeHtml = (value: string) => value.replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch] || ch));
    const { value: formValues } = await Swal.fire({
      title: "Edit Event",
      html: `
        <div class="mb-3">
          <label class="form-label">Event Name</label>
          <input id="swal-input1" class="form-control" value="${escapeHtml(event.name)}">
        </div>
        <div class="mb-3">
          <label class="form-label">Event Date</label>
          <input id="swal-input2" type="date" class="form-control" value="${escapeHtml(event.date)}">
        </div>
        <div class="mb-3">
          <label class="form-label">Event Type</label>
          <select id="swal-input3" class="form-select">
            <option value="chandlo" ${event.event_type === "chandlo" ? "selected" : ""}>Chandlo</option>
            <option value="marriage" ${event.event_type === "marriage" ? "selected" : ""}>Marriage</option>
          </select>
        </div>
        <div class="mb-3" id="bride-groom-div" style="display: ${event.event_type === "marriage" ? "block" : "none"}">
          <label class="form-label">Bride & Groom Name</label>
          <input id="swal-input4" class="form-control" value="${escapeHtml(event.bride_groom_name || "")}">
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Save Changes",
      cancelButtonText: "Cancel",
      didOpen: () => {
        const eventTypeSelect = document.getElementById(
          "swal-input3",
        ) as HTMLSelectElement;
        const brideGroomDiv = document.getElementById("bride-groom-div");
        eventTypeSelect.addEventListener("change", () => {
          if (brideGroomDiv) {
            brideGroomDiv.style.display =
              eventTypeSelect.value === "marriage" ? "block" : "none";
          }
        });
      },
      preConfirm: () => {
        const name = (
          document.getElementById("swal-input1") as HTMLInputElement
        ).value;
        const date = (
          document.getElementById("swal-input2") as HTMLInputElement
        ).value;
        const event_type = (
          document.getElementById("swal-input3") as HTMLSelectElement
        ).value;
        const bride_groom_name = (
          document.getElementById("swal-input4") as HTMLInputElement
        ).value;

        if (!name.trim() || !date || (event_type === "marriage" && !bride_groom_name.trim())) {
          Swal.showValidationMessage("Please fill all required fields");
          return false;
        }

        return { name, date, event_type, bride_groom_name };
      },
    });

    if (formValues) {
      try {
        await Patch("events", event.id, formValues);
        toast.success("Event updated successfully!");
        fetchEvents();
      } catch (error) {
        toast.error("Failed to update event");
      }
    }
  };

  const handleDelete = async (event: Event) => {
    const result = await Swal.fire({
      title: "Delete Event",
      text: `Are you sure you want to delete "${event.name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        await Delete("events", event.id);
        Swal.fire("Deleted!", "Event has been deleted.", "success");
        fetchEvents();
      } catch (error) {
        Swal.fire("Error!", "Failed to delete event", "error");
      }
    }
  };


  const formatDate = (dateString: string) => {
    return new Date(dateString.length === 10 ? dateString + "T00:00:00" : dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const money = (amount?: number) => amount == null ? "—" : Number(amount).toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });
  return (
    <AppLayout title="Events" showBack>
      <div className="el-page">
        <header className="el-banner"><div><h1>My Events</h1><p>Manage your special occasions and celebrations.</p></div><FaCalendarPlus aria-hidden="true" /></header>
        <div className="el-stats">
          {[{ label: "Loaded events", value: events.length, Icon: FaCalendarAlt, tone: "red" }, { label: "Chandlo", value: events.filter(e => e.event_type === "chandlo").length, Icon: FaFire, tone: "gold" }, { label: "Marriage", value: events.filter(e => e.event_type === "marriage").length, Icon: FaHeart, tone: "blue" }].map(({label,value,Icon,tone}) => <div className="el-stat" key={label}><span className={`el-icon el-${tone}`}><Icon/></span><div><small>{label}</small><strong>{loading || failed ? "—" : value}</strong></div></div>)}
        </div>
        <div className="el-toolbar"><div className="el-search"><FaSearch/><input aria-label="Search events" placeholder="Search events..." value={searchQuery} onChange={e=>setSearchQuery(e.target.value)}/></div><button className="el-primary" onClick={()=>navigate("/create-event")}><FaPlus/> Create Event</button></div>
        {loading ? <div className="el-empty" role="status"><span className="spinner-border text-danger"/> <p>Loading events...</p></div> : failed ? <div className="el-empty"><p>Unable to load events.</p><button className="el-primary" onClick={()=>fetchEvents()}>Retry</button></div> : !events.length ? <div className="el-empty"><FaCalendarAlt/><h3>{searchQuery ? "No matching events" : "No events yet"}</h3><p>{searchQuery ? "Try another search." : "Create your first special occasion."}</p><button className="el-primary" onClick={()=>searchQuery ? setSearchQuery("") : navigate("/create-event")}>{searchQuery ? "Clear search" : "Create Event"}</button></div> : <div className="el-grid">
          {events.map(event => <article className="el-card" key={event.id}>
            <div className="el-card-head"><span className={`el-icon ${event.event_type === "marriage" ? "el-red" : "el-gold"}`}>{event.event_type === "marriage" ? <FaHeart/> : <FaFire/>}</span><div className="el-name"><h2>{event.name}</h2><p><FaCalendarAlt/> {formatDate(event.date)}</p></div><span className={`el-status ${event.select_type === "mukel" ? "el-red" : "el-green"}`}>{event.select_type}</span></div>
            <div className="el-meta"><span>{event.event_type}</span>{event.bride_groom_name && <span>{event.bride_groom_name}</span>}</div>
            <div className="el-amount"><small>Total contribution</small><strong className={event.select_type === "mukel" ? "el-paid" : ""}>{money(event.total_amount)}</strong></div>
            <div className="el-actions"><button className="el-blue" onClick={()=>navigate("/invitation",{state:{eventId:event.id}})}><FaEnvelope/> Invite</button><button className="el-green" onClick={()=>navigate("/event-expenses",{state:{eventId:event.id}})}><FaChartLine/> Expenses</button><button className="el-edit" aria-label={`Edit ${event.name}`} title="Edit event" onClick={()=>handleEdit(event)}><FaEdit/></button><button className="el-red" aria-label={`Delete ${event.name}`} title="Delete event" onClick={()=>handleDelete(event)}><FaTrash/></button></div>
          </article>)}
        </div>}
        {hasMore && events.length > 0 && <div className="el-more"><button className="el-primary" disabled={loadingMore} onClick={loadMoreEvents}>{loadingMore ? "Loading..." : "Load More Events"}</button></div>}
      </div>
    </AppLayout>
  );
};
export default EventsList;
