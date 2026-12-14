import { useState, useEffect } from "react";
import "./GuestHistory.css";
import toast from "react-hot-toast";
import useApi from "../hooks/useApi";
import { confirmDelete } from "../utils/sweetAlert";
import { FaEdit, FaTrash, FaCalendarAlt, FaCheckCircle, FaClock } from "react-icons/fa";

interface Guest {
  id: string;
  first_name: string;
  last_name: string;
  surname: string;
  mobile_no: string;
  city: string;
}

interface GuestRecord {
  id: string;
  date: string;
  amount: string;
  select: string;
  event: string;
  bride_groom: string | null;
  guest: string;
  event_type?: string;
  event_name?: string;
  pay_later?: boolean;
  payment_status?: string;
}

interface GuestSummary {
  aavel_total: number;
  mukel_total: number;
  difference: number;
}

interface GuestRecordsProps {
  guest: Guest;
  summary: GuestSummary | null;
}

const GuestRecords = ({ guest, summary }: GuestRecordsProps) => {
  const { GetPaginatedData, Patch, Delete, } = useApi();
  const [records, setRecords] = useState<GuestRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [editingRecord, setEditingRecord] = useState<GuestRecord | null>(null);
  const [editForm, setEditForm] = useState({
    date: "",
    amount: "",
    select: "mukel",
    event_type: "chandlo",
    bride_groom: ""
  });

  useEffect(() => {
    const fetchRecords = async () => {
      setLoading(true);
      try {
        const result = await GetPaginatedData("guestRecord", { 
          queryParams: { guest: guest.id } 
        });
        
        // Filter out summary data - only keep records with valid record fields
        const validRecords = result.data.filter((record: any) => 
          record.id && record.date && record.amount && 
          !record.hasOwnProperty('aavel_total')
        );
        
        setRecords(validRecords);
        setHasNextPage(!!result.nextPage);
      } catch (error) {
        console.error("Failed to fetch records", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guest.id]);

  const loadMoreRecords = async () => {
    if (!hasNextPage || loadingMore) return;
    
    setLoadingMore(true);
    try {
      const result = await GetPaginatedData("guestRecord", { 
        page: currentPage + 1,
        queryParams: { guest: guest.id } 
      });
      
      const validRecords = result.data.filter((record: any) => 
        record.id && record.date && record.amount && 
        !record.hasOwnProperty('aavel_total')
      );
      
      setRecords(prev => [...prev, ...validRecords]);
      setCurrentPage(prev => prev + 1);
      setHasNextPage(!!result.nextPage);
    } catch (error) {
      console.error("Failed to load more records", error);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleEditRecord = (record: GuestRecord) => {
    setEditingRecord(record);
    setEditForm({
      date: record.date,
      amount: record.amount,
      select: record.select,
      event_type: record.event_type || "chandlo",
      bride_groom: record.bride_groom || ""
    });
  };

  const handleUpdateRecord = async () => {
    if (!editingRecord) return;
    
    try {
      await Patch("guestRecord", editingRecord.id, editForm);
      
      setRecords(records.map(record => 
        record.id === editingRecord.id 
          ? { ...record, ...editForm }
          : record
      ));
      
      setEditingRecord(null);
      toast.success("Record updated successfully!");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update record");
    }
  };

  const handleTogglePayLater = async (recordId: string, currentPayLater: boolean) => {
    try {
      await Patch("guestRecord", recordId, { pay_later: !currentPayLater });
      
      setRecords(records.map(record => 
        record.id === recordId 
          ? { ...record, pay_later: !currentPayLater }
          : record
      ));
      
      toast.success(`Payment status updated to ${!currentPayLater ? 'Pay Later' : 'Paid'}!`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update payment status");
    }
  };

  const handleDeleteRecord = async (recordId: string) => {
    const confirmed = await confirmDelete("This record will be permanently deleted!");
    if (!confirmed) return;
    
    try {
      await Delete("guestRecord", recordId);
      
      setRecords(records.filter(record => record.id !== recordId));
      toast.success("Record deleted successfully!");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete record");
    }
  };

  const money = (value: string | number) => Number(value).toLocaleString("en-IN", { style: "currency", currency: "INR" });
  return (
    <div className="gh-records">
      <div className="gh-banner"><div className="gh-person"><span className="gh-avatar gh-primary">{guest.first_name?.charAt(0).toUpperCase()}</span><div><h2>{guest.first_name} {guest.last_name} {guest.surname}</h2><p>{guest.city} {guest.mobile_no && `• ${guest.mobile_no}`}</p><small>Guest Contribution History</small></div></div></div>
      {summary && <div className="gh-stats">{[{label:"Aavel (Received)", value:summary.aavel_total, color:"gh-green", icon:"↙"},{label:"Mukel (Paid)", value:summary.mukel_total, color:"gh-red", icon:"↗"},{label:"Net Difference", value:summary.difference, color:"gh-blue", icon:"⇄"}].map(s => <div className="gh-card gh-stat" key={s.label}><span className={`gh-action ${s.color}`}>{s.icon}</span><small>{s.label}</small><h3 className={s.color}>{money(s.value)}</h3></div>)}</div>}
      <div className="gh-card"><div className="gh-heading"><h3>Transaction History</h3><small>{records.length} records loaded</small></div>
      {loading ? <div className="gh-empty">Loading records...</div> : !records.length ? <div className="gh-empty">No records found</div> : <div className="gh-table-wrap"><table className="gh-table"><thead><tr><th>Date</th><th>Event</th><th>Type</th><th>Amount</th><th>Payment</th><th>Actions</th></tr></thead><tbody>{records.map(record => <tr key={record.id}><td data-label="Date"><FaCalendarAlt/> {new Date(record.date).toLocaleDateString("en-IN")}</td><td data-label="Event"><strong>{record.event_name || (record.event_type === "marriage" ? "Marriage" : "Chandlo")}</strong>{record.bride_groom && <small className="d-block">{record.bride_groom}</small>}</td><td data-label="Type"><span className={`gh-tag ${record.select === "aavel" ? "gh-green" : "gh-red"}`}>{record.select === "aavel" ? "Aavel" : "Mukel"}</span></td><td data-label="Amount"><strong className={record.select === "aavel" ? "gh-green" : "gh-red"}>{money(record.amount)}</strong></td><td data-label="Payment"><span className={`gh-tag ${record.pay_later ? "gh-gold" : "gh-green"}`}>{record.pay_later ? "Pay Later" : "Paid"}</span></td><td data-label="Actions"><div className="gh-actions"><button className="gh-action gh-gold" title={record.pay_later ? "Mark as Paid" : "Mark Pay Later"} aria-label={record.pay_later ? "Mark as Paid" : "Mark Pay Later"} onClick={() => handleTogglePayLater(record.id, !!record.pay_later)}>{record.pay_later ? <FaCheckCircle/> : <FaClock/>}</button><button className="gh-action gh-blue" aria-label="Edit record" onClick={() => handleEditRecord(record)}><FaEdit/></button><button className="gh-action gh-red" aria-label="Delete record" onClick={() => handleDeleteRecord(record.id)}><FaTrash/></button></div></td></tr>)}</tbody></table></div>}
      </div>
      {hasNextPage && (
        <div className="text-center mt-3">
          <button 
            className="btn btn-outline-primary"
            onClick={loadMoreRecords}
            disabled={loadingMore}
          >
            {loadingMore ? "Loading..." : "Load More"}
          </button>
        </div>
      )}
      
      {/* Edit Modal */}
      {editingRecord && (
        <div className="modal show d-block gh-modal" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Record</h5>
                <button 
                  className="btn-close" 
                  onClick={() => setEditingRecord(null)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={editForm.date}
                    onChange={(e) => setEditForm({...editForm, date: e.target.value})}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Amount</label>
                  <input
                    type="number"
                    className="form-control"
                    value={editForm.amount}
                    onChange={(e) => setEditForm({...editForm, amount: e.target.value})}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Type</label>
                  <select
                    className="form-select"
                    value={editForm.select}
                    onChange={(e) => setEditForm({...editForm, select: e.target.value})}
                  >
                    <option value="mukel">Mukel</option>
                    <option value="aavel">Aavel</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Event</label>
                  <select
                    className="form-select"
                    value={editForm.event_type}
                    onChange={(e) => setEditForm({...editForm, event_type: e.target.value})}
                  >
                    <option value="chandlo">Chandlo</option>
                    <option value="marriage">Marriage</option>
                  </select>
                </div>
                {editForm.event_type === "marriage" && (
                  <div className="mb-3">
                    <label className="form-label">Bride/Groom Name</label>
                    <input
                      className="form-control"
                      value={editForm.bride_groom}
                      onChange={(e) => setEditForm({...editForm, bride_groom: e.target.value})}
                    />
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button 
                  className="btn btn-secondary" 
                  onClick={() => setEditingRecord(null)}
                >
                  Cancel
                </button>
                <button 
                  className="gh-btn gh-primary" 
                  onClick={handleUpdateRecord}
                >
                  Update
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GuestRecords;
