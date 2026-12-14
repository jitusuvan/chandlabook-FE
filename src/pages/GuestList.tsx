import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import useApi from "../hooks/useApi";
import { confirmDelete } from "../utils/sweetAlert";
import "./GuestHistory.css";
import { FaSearch, FaEdit, FaTrash, FaUser, FaMapMarkerAlt, FaChevronRight } from "react-icons/fa";

interface Guest {
  id: string;
  first_name: string;
  last_name: string;
  surname: string;
  mobile_no: string;
  city: string;
}

interface GuestListProps {
  onSelectGuest: (guest: Guest) => void;
}

const GuestList = ({ onSelectGuest }: GuestListProps) => {
  const { GetPaginatedData, Patch, Delete } = useApi();
  const [guests, setGuests] = useState<Guest[]>([]);
  const [allGuests, setAllGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [editForm, setEditForm] = useState({
    first_name: "",
    last_name: "",
    surname: "",
    mobile_no: "",
    city: ""
  });

  useEffect(() => {
    const fetchGuests = async () => {
      try {
        const result = await GetPaginatedData("guest");
        setGuests(result.data);
        setAllGuests(result.data);
        setHasNextPage(!!result.nextPage);
      } catch (error) {
        console.error("Failed to fetch guests", error);
      } finally {
        setLoading(false);
      }
    };
    fetchGuests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadMoreGuests = async () => {
    if (!hasNextPage || loadingMore) return;
    
    setLoadingMore(true);
    try {
      const result = await GetPaginatedData("guest", { page: currentPage + 1 });
      setGuests(prev => [...prev, ...result.data]);
      setAllGuests(prev => [...prev, ...result.data]);
      setCurrentPage(prev => prev + 1);
      setHasNextPage(!!result.nextPage);
    } catch (error) {
      console.error("Failed to load more guests", error);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim().length < 2) {
      setGuests(allGuests);
      return;
    }

    try {
      const result = await GetPaginatedData("guest", { search: query });
      setGuests(result.data);
    } catch (error) {
      console.error("Search failed", error);
    }
  };

  const handleEditGuest = (guest: Guest) => {
    setEditingGuest(guest);
    setEditForm({
      first_name: guest.first_name,
      last_name: guest.last_name || "",
      surname: guest.surname,
      mobile_no: guest.mobile_no,
      city: guest.city
    });
  };

  const handleUpdateGuest = async () => {
    if (!editingGuest) return;
    
    try {
      await Patch("guest", editingGuest.id, editForm);
      
      setGuests(guests.map(guest => 
        guest.id === editingGuest.id 
          ? { ...guest, ...editForm }
          : guest
      ));
      
      setAllGuests(prev => prev.map(g => g.id === editingGuest.id ? { ...g, ...editForm } : g));
      setEditingGuest(null);
      toast.success("Guest updated successfully!");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update guest");
    }
  };

  const handleDeleteGuest = async (guestId: string) => {
    const confirmed = await confirmDelete("This guest will be permanently deleted!");
    if (!confirmed) return;
    
    try {
      await Delete("guest", guestId);
      
      setGuests(guests.filter(guest => guest.id !== guestId));
      setAllGuests(prev => prev.filter(g => g.id !== guestId));
      toast.success("Guest deleted successfully!");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete guest");
    }
  };

  return (
    <div className="gh-card">
      <div className="gh-heading"><h3>All Guests</h3><small>{guests.length} guests loaded</small></div>
      <div className="gh-search"><FaSearch/><input aria-label="Search guests" placeholder="Search by name..." value={searchQuery} onChange={e => handleSearch(e.target.value)}/></div>
      {loading ? <div className="gh-empty">Loading guests...</div> : !guests.length ? <div className="gh-empty"><FaUser/><p>No guests found</p></div> : <div className="gh-table-wrap"><table className="gh-table"><thead><tr><th>Guest Name</th><th>City</th><th>Mobile</th><th>Actions</th></tr></thead><tbody>{guests.map(guest => <tr key={guest.id}><td data-label="Guest"><button className="gh-person gh-link" onClick={() => onSelectGuest(guest)}><span className="gh-avatar">{guest.first_name?.charAt(0).toUpperCase() || "G"}</span><span><strong>{guest.first_name} {guest.last_name} {guest.surname}</strong><small>View history</small></span></button></td><td data-label="City"><FaMapMarkerAlt/> {guest.city || "—"}</td><td data-label="Mobile">{guest.mobile_no || "—"}</td><td data-label="Actions"><div className="gh-actions"><button className="gh-action gh-blue" title="Edit guest" aria-label="Edit guest" onClick={() => handleEditGuest(guest)}><FaEdit/></button><button className="gh-action gh-red" title="Delete guest" aria-label="Delete guest" onClick={() => handleDeleteGuest(guest.id)}><FaTrash/></button><button className="gh-action" aria-label="View history" onClick={() => onSelectGuest(guest)}><FaChevronRight/></button></div></td></tr>)}</tbody></table></div>}
      {hasNextPage && !searchQuery && (
        <div className="text-center mt-3">
          <button 
            className="btn btn-outline-primary"
            onClick={loadMoreGuests}
            disabled={loadingMore}
          >
            {loadingMore ? "Loading..." : "Load More"}
          </button>
        </div>
      )}
      
      {/* Edit Modal */}
      {editingGuest && (
        <div className="modal show d-block gh-modal" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Guest</h5>
                <button 
                  className="btn-close" 
                  onClick={() => setEditingGuest(null)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">First Name</label>
                  <input
                    className="form-control"
                    value={editForm.first_name}
                    onChange={(e) => setEditForm({...editForm, first_name: e.target.value})}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Last Name</label>
                  <input
                    className="form-control"
                    value={editForm.last_name}
                    onChange={(e) => setEditForm({...editForm, last_name: e.target.value})}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Surname</label>
                  <input
                    className="form-control"
                    value={editForm.surname}
                    onChange={(e) => setEditForm({...editForm, surname: e.target.value})}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Mobile No</label>
                  <input
                    className="form-control"
                    value={editForm.mobile_no}
                    onChange={(e) => setEditForm({...editForm, mobile_no: e.target.value})}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">City</label>
                  <input
                    className="form-control"
                    value={editForm.city}
                    onChange={(e) => setEditForm({...editForm, city: e.target.value})}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  className="btn btn-secondary" 
                  onClick={() => setEditingGuest(null)}
                >
                  Cancel
                </button>
                <button 
                  className="gh-btn gh-primary" 
                  onClick={handleUpdateGuest}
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

export default GuestList;