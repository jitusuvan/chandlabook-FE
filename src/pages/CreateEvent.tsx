import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { FaCalendarAlt, FaCalendarPlus, FaFire, FaHeart, FaCheckCircle, FaRegCircle, FaInfoCircle, FaPlus } from "react-icons/fa";
import AppLayout from "../layouts/AppLayout";
import useApi from "../hooks/useApi";
import type { ValidationErrors } from "../utils/validation";
import { capitalizeFirst } from "../utils/textUtils";
import "./CreateEvent.css";

const CreateEvent = () => {
  const { Post } = useApi();
  const navigate = useNavigate();
  const [eventData, setEventData] = useState({ name: "", date: "", event_type: "chandlo", select_type: "aavel", bride_groom_name: "" });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const marriage = eventData.event_type === "marriage";
  const handleInputChange = (field: keyof typeof eventData, value: string) => {
    setEventData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: "", ...(field === "event_type" ? { bride_groom_name: "" } : {}) }));
  };
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    const next: ValidationErrors = {};
    if (!eventData.name.trim()) next.name = "Event name is required";
    else if (eventData.name.trim().length < 3) next.name = "Event name must be at least 3 characters";
    if (!eventData.date) next.date = "Event date is required";
    if (marriage && !eventData.bride_groom_name.trim()) next.bride_groom_name = "Bride/Groom name is required for marriage events";
    setErrors(next);
    if (Object.keys(next).length) { toast.error("Please fix the errors"); return; }
    setIsSubmitting(true);
    try {
      await Post("events", { name: eventData.name.trim(), date: eventData.date, event_type: eventData.event_type, select_type: "aavel", ...(marriage ? { bride_groom_name: eventData.bride_groom_name.trim() } : {}) });
      toast.success("Event created successfully!");
      navigate("/events");
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err?.response?.data?.message || "Failed to create event");
    } finally { setIsSubmitting(false); }
  };
  const displayDate = eventData.date ? new Date(eventData.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Event date not selected";
  return (
    <AppLayout title="Create Event" showBack>
      <div className="ce-page">
        <div className="ce-banner"><div className="ce-banner-icon"><FaCalendarPlus /></div><div><h1>Create New Event</h1><p>Plan your special occasion and manage contributions.</p></div></div>
        <div className="ce-layout">
          <form className="ce-card" onSubmit={handleSubmit} noValidate>
            <h2><FaCalendarAlt /> Event Information</h2>
            <fieldset disabled={isSubmitting}>
              <legend>Event Type</legend>
              <div className="ce-types">
                {([{ value: "chandlo", label: "Chandlo", desc: "Traditional ceremony", Icon: FaFire }, { value: "marriage", label: "Marriage", desc: "Wedding celebration", Icon: FaHeart }]).map(({value,label,desc,Icon}) => (
                  <button key={value} type="button" aria-pressed={eventData.event_type === value} className={`ce-type ${eventData.event_type === value ? "ce-selected" : ""}`} onClick={() => handleInputChange("event_type",value)}>
                    <span className="ce-type-top"><Icon className={value === "chandlo" ? "ce-gold" : "ce-red"}/>{eventData.event_type === value ? <FaCheckCircle className="ce-red"/> : <FaRegCircle className="ce-muted"/>}</span><strong>{label}</strong><small>{desc}</small>
                  </button>
                ))}
              </div>
              <div className="ce-field"><label htmlFor="ce-name">Event Name <span>*</span></label><input id="ce-name" maxLength={100} placeholder="e.g. Rathod Family Chandlo" value={eventData.name} onChange={e=>handleInputChange("name",capitalizeFirst(e.target.value))} aria-invalid={!!errors.name} aria-describedby={errors.name ? "ce-name-error" : undefined} required/>{errors.name && <small id="ce-name-error" className="ce-error">{errors.name}</small>}</div>
              <div className="ce-field"><label htmlFor="ce-date">Event Date <span>*</span></label><input id="ce-date" type="date" value={eventData.date} onChange={e=>handleInputChange("date",e.target.value)} aria-invalid={!!errors.date} aria-describedby={errors.date ? "ce-date-error" : undefined} required/>{errors.date && <small id="ce-date-error" className="ce-error">{errors.date}</small>}</div>
              {marriage && <div className="ce-couple"><h3><FaHeart/> Couple Details</h3><div className="ce-field"><label htmlFor="ce-couple">Bride &amp; Groom Name <span>*</span></label><input id="ce-couple" placeholder="e.g. Raj & Priya" value={eventData.bride_groom_name} onChange={e=>handleInputChange("bride_groom_name",capitalizeFirst(e.target.value))} aria-invalid={!!errors.bride_groom_name} aria-describedby={errors.bride_groom_name ? "ce-couple-error" : undefined} required/>{errors.bride_groom_name && <small id="ce-couple-error" className="ce-error">{errors.bride_groom_name}</small>}</div></div>}
              <div className="ce-info"><FaInfoCircle/><span>Once created, you can start adding guests and recording contributions.</span></div>
              <div className="ce-actions"><button type="button" className="ce-cancel" onClick={()=>navigate("/events")}>Cancel</button><button type="submit" className="ce-submit">{isSubmitting ? "Creating Event..." : <><FaPlus/> Create Event</>}</button></div>
            </fieldset>
          </form>
          <aside className="ce-card ce-preview"><h2>Live Preview</h2><p className="ce-muted">Your event at a glance</p><div className="ce-preview-art"><div className="ce-preview-icon">{marriage ? <FaHeart/> : <FaFire/>}</div><h3>{eventData.name || (marriage ? "Your Marriage Event" : "Your Chandlo Event")}</h3><p>{marriage ? "Marriage Ceremony" : "Chandlo Ceremony"}</p>{marriage && eventData.bride_groom_name && <p>{eventData.bride_groom_name}</p>}<div className="ce-preview-date"><FaCalendarAlt/> {displayDate}</div></div><dl><div><dt>Contribution type</dt><dd className="ce-green">Aavel</dd></div><div><dt>Total guests</dt><dd>0</dd></div><div><dt>Total received</dt><dd>₹0.00</dd></div></dl></aside>
        </div>
      </div>
    </AppLayout>
  );
};
export default CreateEvent;
