import { FaUserPlus, FaCalendarAlt, FaReceipt, FaPlus, FaCheck, FaClock, FaArrowDown, FaArrowUp, FaRing, FaFire, FaTrash } from "react-icons/fa";
import "./AddRecord.css";
import { useState } from "react";
import toast from "react-hot-toast";
import AppLayout from "../layouts/AppLayout";
import useApi from "../hooks/useApi";
import { validateForm, commonRules } from "../utils/validation";
import type { ValidationErrors } from "../utils/validation";
import { capitalizeFirst } from "../utils/textUtils";
import FormInput from "../components/ui/FormInput";
import SearchInput from "../components/ui/SearchInput";
import PaginatedSearchSelect from "../components/ui/PaginatedSearchSelect";

interface Guest {
  id: string;
  first_name: string;
  last_name: string;
  surname: string;
  mobile_no: string;
  city: string;
}
interface Event {
  id: string;
  name: string;
  date: string;
  event_type: string;
  select_type: string;
  bride_groom_name?: string;
  total_amount?: number;
}


const AddRecord = () => {
  const { Post, GetPaginatedData } = useApi();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showGuestForm, setShowGuestForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Guest[]>([]);
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [guestData, setGuestData] = useState({
    first_name: "",
    last_name: "",
    surname: "",
    // mobile_no: "",
    city: "",
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [records, setRecords] = useState([
    {
      date: "",
      amount: "",
      select: "mukel",
      event: "chandlo",
      bride_groom: "",
      pay_later: false,
    },
  ]);
const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

const handleSelectEvent = (event: Event) => {
  setSelectedEvent(event);
  // Auto-fill record data from event
  setRecords([{
    date: event.date,
    amount: "",
    select: event.select_type,
    event: event.event_type,
    bride_groom: event.bride_groom_name || "",
    pay_later: false,
  }]);
};

  const addRecord = () => {
    setRecords([
      ...records,
      {
        date: "",
        amount: "",
        select: "aavel",
        event: "chandlo",
        bride_groom: "",
        pay_later: false,
      },
    ]);
  };

  const removeRecord = (index: number) => {
    setRecords(records.filter((_, i) => i !== index));
  };

  const updateRecord = (index: number, field: string, value: string) => {
    const newRecords = [...records];
    if (field === 'pay_later') {
      newRecords[index][field as keyof typeof newRecords[0]] = (value === 'true') as never;
    } else {
      newRecords[index][field as keyof typeof newRecords[0]] = value as never;
    }
    setRecords(newRecords);
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      const result = await GetPaginatedData("guest", { search: query });
      setSearchResults(result.data);
    } catch (error) {
      console.error("Search failed", error);
    }
  };

  const handleSelectGuest = (guest: Guest) => {
    setSelectedGuest(guest);
    setSearchQuery(`${guest.first_name} ${guest.last_name} ${guest.surname}`);
    setSearchResults([]);
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setErrors({});

    // Validate guest data if creating new guest
    if (!selectedGuest) {
      const guestFormData = new FormData();
      Object.entries(guestData).forEach(([key, value]) => {
        guestFormData.append(key, value);
      });

      const guestValidationRules = {
        first_name: commonRules.name,
        last_name: commonRules.name,
        surname: commonRules.name,
        // mobile_no: commonRules.phone,
        city: commonRules.city
      };

      const guestErrors = validateForm(guestFormData, guestValidationRules);
      if (Object.keys(guestErrors).length > 0) {
        setErrors(guestErrors);
        toast.error("Please fix guest information errors");
        return;
      }
    }

    // Validate records
    const recordErrors: ValidationErrors = {};
    records.forEach((record, idx) => {
      if (!record.date) recordErrors[`date_${idx}`] = "Date is required";
      if (!record.amount) recordErrors[`amount_${idx}`] = "Amount is required";
      else if (!/^\d+(\.\d{1,2})?$/.test(record.amount) || parseFloat(record.amount) <= 0) {
        recordErrors[`amount_${idx}`] = "Enter valid amount";
      }
      if (record.event === "marriage" && !record.bride_groom.trim()) {
        recordErrors[`bride_groom_${idx}`] = "Bride/Groom name is required";
      }
    });

    if (Object.keys(recordErrors).length > 0) {
      setErrors(recordErrors);
      toast.error("Please fix record errors");
      return;
    }

    setIsSubmitting(true);
    try {
      let guestId: string;

      if (selectedGuest) {
        guestId = selectedGuest.id;
      } else {
        const guestResponse = await Post("guest", guestData);
        guestId = guestResponse.data.id;
      }

      // Create all records for this guest
      await Promise.all(
        records.map((record) => {
          const payload = {
  guest: guestId,
  event: selectedEvent?.id || null, // Add event FK
  date: record.date,
  amount: record.amount,
  select: record.select,
  event_type: record.event, // Changed from 'event' to 'event_type'
  pay_later: record.pay_later,
  ...(record.event === "marriage" && { bride_groom: record.bride_groom }),
};

          // const payload = {
          //   guest: guestId,
          //   date: record.date,
          //   amount: record.amount,
          //   select: record.select,
          //   event: record.event,
          //   ...(record.event === "marriage" && { bride_groom: record.bride_groom }),
          // };
          return Post("guestRecord", payload);
        })
      );

      toast.success(`${records.length} record(s) created!`);
      setSelectedEvent(null);
      setShowGuestForm(false);
      setSelectedGuest(null);
      setSearchQuery("");
      setGuestData({ first_name: "", last_name: "", surname: "", city: "" });
      setRecords([{ date: "", amount: "", select: "mukel", event: "chandlo", bride_groom: "", pay_later: false }]);
      setErrors({});
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create guest/record");
    } finally {
      setIsSubmitting(false);
    }
  };

  const total = records.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  const ready = showGuestForm || !!selectedGuest;
  const resetEvent = () => {
    setSelectedEvent(null);
    setRecords([{ date: "", amount: "", select: "mukel", event: "chandlo", bride_groom: "", pay_later: false }]);
  };
  return (
    <AppLayout title="Add Record" showBack>
      <div className="ar-page">
        <header className="ar-hero"><div><small>CONTRIBUTION MANAGEMENT</small><h2>Add New Record</h2><p>Record Chandlo and Marriage contributions easily.</p></div><FaReceipt /></header>
        <fieldset disabled={isSubmitting} className="ar-fieldset">
        <section className="ar-card">
          <div className="ar-heading"><span className="ar-icon"><FaUserPlus /></span><div><h3>Guest Information</h3><p>{showGuestForm ? "Enter new guest details" : "Find an existing guest"}</p></div>{showGuestForm && <button type="button" className="ar-link" onClick={() => {setShowGuestForm(false); setErrors({});}}>Search existing guest</button>}</div>
          {!ready && <><SearchInput placeholder="Search by name..." value={searchQuery} onChange={handleSearch} />
          {searchQuery.trim().length >= 2 && <div className="ar-results">{searchResults.length ? searchResults.map(g => <button type="button" key={g.id} onClick={() => handleSelectGuest(g)}><strong>{g.first_name} {g.last_name} {g.surname}</strong><small>{g.city}</small></button>) : <p>No guests found</p>}</div>}
          <button type="button" className="ar-outline mt-3" onClick={() => setShowGuestForm(true)}><FaPlus /> Add New Guest</button></>}
          {selectedGuest && !showGuestForm && <div className="ar-selected"><div><strong>{selectedGuest.first_name} {selectedGuest.last_name} {selectedGuest.surname}</strong><small>{selectedGuest.city}</small></div><button type="button" className="ar-link" onClick={() => {setSelectedGuest(null);setSearchQuery("");setSearchResults([]);}}>Change</button></div>}
          {showGuestForm && <div className="ar-grid">{([ ["first_name", "First Name"], ["last_name", "Last Name"], ["surname", "Surname"], ["city", "City / Village"] ] as const).map(([key,label]) => <FormInput key={key} label={label} name={key} placeholder={`Enter ${label.toLowerCase()}`} maxLength={50} value={guestData[key]} error={errors[key]} onChange={e => setGuestData(prev => ({...prev,[key]:capitalizeFirst(e.target.value)}))} />)}</div>}
        </section>
        {ready && <>
        <section className="ar-card"><div className="ar-heading"><span className="ar-icon gold"><FaCalendarAlt /></span><div><h3>Select Event</h3><p>Optional · Automatically fill event details</p></div></div>
          <PaginatedSearchSelect api="events" getOptionLabel={event => `${event.name} - ${new Date(event.date).toLocaleDateString()}`} onSelect={handleSelectEvent} value={selectedEvent} placeholder="Search and select event..." />
          {selectedEvent && <div className="ar-selected mt-3"><div><strong>{selectedEvent.name}</strong><small>{selectedEvent.date} · {selectedEvent.event_type} · {selectedEvent.select_type}{selectedEvent.bride_groom_name && ` · ${selectedEvent.bride_groom_name}`}</small></div><button type="button" className="ar-link" onClick={resetEvent}>Change</button></div>}
        </section>
        <section className="ar-card"><div className="ar-heading"><span className="ar-icon"><FaReceipt /></span><div><h3>Contribution Details</h3><p>Add single or multiple records</p></div><span className="ar-count">{records.length} Record(s)</span></div>
          {records.map((record,idx) => <div className="ar-record" key={idx}>
            <div className="ar-record-head"><strong>Record #{String(idx+1).padStart(2,"0")}</strong>{records.length > 1 && <button type="button" className="ar-link" onClick={() => removeRecord(idx)}><FaTrash /> Remove</button>}</div>
            {!selectedEvent && <div className="ar-grid ar-types"><div><label>Contribution Type</label><div className="ar-options">{([ ["aavel","Aavel","Received",FaArrowDown], ["mukel","Mukel","Paid",FaArrowUp] ] as const).map(([v,label,desc,Icon]) => <button type="button" key={v} aria-pressed={record.select===v} className={`ar-option ${v} ${record.select===v ? "active" : ""}`} onClick={() => updateRecord(idx,"select",v)}><Icon/><strong>{label}</strong><small>{desc}</small></button>)}</div></div><div><label>Event Type</label><div className="ar-options">{([ ["chandlo","Chandlo",FaFire], ["marriage","Marriage",FaRing] ] as const).map(([v,label,Icon]) => <button type="button" key={v} aria-pressed={record.event===v} className={`ar-option gold ${record.event===v ? "active" : ""}`} onClick={() => updateRecord(idx,"event",v)}><Icon/><strong>{label}</strong></button>)}</div></div></div>}
            <div className="ar-grid">
              {!selectedEvent && <div><label htmlFor={`ar-date-${idx}`}>Date</label><input id={`ar-date-${idx}`} type="date" className={`form-control ${errors[`date_${idx}`] ? "is-invalid" : ""}`} value={record.date} onChange={e => updateRecord(idx,"date",e.target.value)} /><div className="invalid-feedback">{errors[`date_${idx}`]}</div></div>}
              <div><label htmlFor={`ar-amount-${idx}`}>Amount</label><div className="input-group"><span className="input-group-text">₹</span><input id={`ar-amount-${idx}`} type="number" min="0.01" step="0.01" placeholder="0.00" className={`form-control ${errors[`amount_${idx}`] ? "is-invalid" : ""}`} value={record.amount} onChange={e => updateRecord(idx,"amount",e.target.value)} /><div className="invalid-feedback">{errors[`amount_${idx}`]}</div></div></div>
              {record.event === "marriage" && (!selectedEvent || !selectedEvent.bride_groom_name) && <div className="ar-wide"><FormInput label="Bride/Groom Name" placeholder="Enter bride/groom name" maxLength={100} value={record.bride_groom} error={errors[`bride_groom_${idx}`]} onChange={e => updateRecord(idx,"bride_groom",e.target.value)} /></div>}
            </div>
            <label className="ar-pay"><input type="checkbox" checked={record.pay_later} onChange={e => updateRecord(idx,"pay_later",String(e.target.checked))}/><span><strong>Pay Later</strong><small>Mark this contribution as pending.</small></span><FaClock /></label>
          </div>)}
          {!selectedEvent && <button type="button" className="ar-add" onClick={addRecord}><FaPlus /> Add Another Record</button>}
        </section>
        <section className="ar-card ar-footer"><div><small>Total Contribution · {records.length} Record(s)</small><h2>{total.toLocaleString("en-IN",{style:"currency",currency:"INR"})}</h2></div><button type="button" className="ar-primary" onClick={handleSubmit} disabled={isSubmitting}><FaCheck /> {isSubmitting ? "Creating..." : `Create ${records.length} Record${records.length>1 ? "s" : ""}`}</button></section>
        </>}
        </fieldset>
      </div>
    </AppLayout>
  );
};
export default AddRecord;
