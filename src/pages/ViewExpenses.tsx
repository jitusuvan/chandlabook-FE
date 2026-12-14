import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import AppLayout from "../layouts/AppLayout";
import useApi from "../hooks/useApi";

import {
  FaEdit,
  FaTrash,
  FaRupeeSign,
  FaFileInvoiceDollar,
  FaPlus,
  FaWallet,
  FaCalendarAlt,
  FaSearch,
  FaFilter,
  FaReceipt,
  FaTimes,
  FaSave,
} from "react-icons/fa";

import "./Expense.css";

interface Expense {
  id: string;
  name: string;
  amount: string | number;
  notes?: string;
  created_at: string;
  event_name?: string;
  event_date?: string;
}

const ViewExpenses = () => {
  const navigate = useNavigate();
  const { Get, Delete, Put } = useApi();

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [partial, setPartial] = useState(false);

  const [search, setSearch] = useState("");
  const [eventFilter, setEventFilter] = useState("");

  const [editingExpense, setEditingExpense] =
    useState<Expense | null>(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    amount: "",
    notes: "",
  });

  useEffect(() => {
    fetchAllExpenses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // FETCH EXPENSES
  const fetchAllExpenses = async () => {
    setLoading(true);
    setFetchError(false);

    try {
      const response = await Get("expense");

      let expenseData: Expense[] = [];

      if (Array.isArray(response)) {
        expenseData = response;
      } else if (Array.isArray(response?.results)) {
        expenseData = response.results;
      } else if (Array.isArray(response?.data)) {
        expenseData = response.data;
      } else {
        throw new Error("Invalid expense response");
      }

      setExpenses(expenseData);
      setPartial(Boolean(response?.next));
    } catch (error) {
      console.error("Failed to fetch expenses:", error);
      setFetchError(true);
      toast.error("Failed to load expenses");
    } finally {
      setLoading(false);
    }
  };

  // FORMAT AMOUNT
  const formatAmount = (amount: string | number) => {
    return (Number(amount) || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });
  };

  // FORMAT DATE
  const formatDate = (date?: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // TOTAL EXPENSES
  const getTotalExpenses = () => {
    return expenses.reduce(
      (total, expense) =>
        total + (Number(expense.amount) || 0),
      0
    );
  };

  // EVENT FILTER OPTIONS
  const getEventKey = (expense: Expense) =>
    JSON.stringify([
      expense.event_name || "",
      expense.event_date || "",
    ]);

  const eventOptions = Array.from(
    new Map(
      expenses
        .filter((expense) => expense.event_name)
        .map((expense) => [
          getEventKey(expense),
          {
            key: getEventKey(expense),
            name: expense.event_name,
            date: expense.event_date,
          },
        ])
    ).values()
  );

  // SEARCH & FILTER
  const filteredExpenses = expenses.filter((expense) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      expense.name.toLowerCase().includes(query) ||
      (expense.event_name || "").toLowerCase().includes(query) ||
      (expense.notes || "").toLowerCase().includes(query) ||
      String(expense.amount).includes(query);

    const matchesEvent =
      !eventFilter || getEventKey(expense) === eventFilter;

    return matchesSearch && matchesEvent;
  });

  const filteredTotal = filteredExpenses.reduce(
    (total, expense) =>
      total + (Number(expense.amount) || 0),
    0
  );

  // EDIT EXPENSE
  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);

    setFormData({
      name: expense.name,
      amount: expense.amount.toString(),
      notes: expense.notes || "",
    });

    setShowEditModal(true);
  };

  const handleCloseEdit = () => {
    if (isUpdating) return;

    setEditingExpense(null);
    setShowEditModal(false);

    setFormData({
      name: "",
      amount: "",
      notes: "",
    });
  };

  // UPDATE EXPENSE
  const handleUpdateExpense = async () => {
    if (!editingExpense || isUpdating) return;

    if (!formData.name.trim()) {
      toast.error("Please enter expense name");
      return;
    }

    const amount = Number(formData.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    setIsUpdating(true);

    try {
      const payload = {
        name: formData.name.trim(),
        amount,
        notes: formData.notes.trim() || null,
      };

      await Put("expense", editingExpense.id, payload);

      toast.success("Expense updated successfully!");

      setShowEditModal(false);
      setEditingExpense(null);

      setFormData({
        name: "",
        amount: "",
        notes: "",
      });

      await fetchAllExpenses();
    } catch (error) {
      console.error("Failed to update expense:", error);
      toast.error("Failed to update expense");
    } finally {
      setIsUpdating(false);
    }
  };

  // DELETE EXPENSE
  const handleDelete = async (expenseId: string) => {
    if (deletingId) return;

    if (!window.confirm("Are you sure you want to delete this expense?")) {
      return;
    }

    setDeletingId(expenseId);

    try {
      await Delete("expense", expenseId);

      toast.success("Expense deleted successfully!");

      await fetchAllExpenses();
    } catch (error) {
      console.error("Failed to delete expense:", error);
      toast.error("Failed to delete expense");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AppLayout title="All Expenses" showBack>
      <div className="ex-page">

        {/* PAGE BANNER */}
        <div className="ex-banner">
          <div>
            <span className="ex-eyebrow">
              FINANCIAL MANAGEMENT
            </span>

            <h2>Expense Management</h2>

            <p>
              Manage and track all your celebration expenses.
            </p>
          </div>

          <div className="ex-banner-icon">
            <FaWallet />
          </div>
        </div>

        {/* SUMMARY CARDS */}
        <div className="ex-stats">

          {/* TOTAL EXPENSES */}
          <div className="ex-stat-card">
            <div className="ex-icon ex-red">
              <FaRupeeSign />
            </div>

            <div>
              <span>
                {partial ? "Loaded Expenses" : "Total Expenses"}
              </span>

              <h3 className="ex-text-red">
                {loading || fetchError
                  ? "—"
                  : formatAmount(getTotalExpenses())}
              </h3>
            </div>
          </div>

          {/* EXPENSE RECORDS */}
          <div className="ex-stat-card">
            <div className="ex-icon ex-blue">
              <FaFileInvoiceDollar />
            </div>

            <div>
              <span>Expense Records</span>

              <h3>
                {loading || fetchError ? "—" : expenses.length}
              </h3>
            </div>
          </div>

          {/* TOTAL EVENTS */}
          <div className="ex-stat-card">
            <div className="ex-icon ex-green">
              <FaCalendarAlt />
            </div>

            <div>
              <span>Events with Expenses</span>

              <h3>
                {loading || fetchError ? "—" : eventOptions.length}
              </h3>
            </div>
          </div>
        </div>

        {partial && (
          <div className="ex-info">
            Totals and filters include only loaded expense records.
          </div>
        )}

        {/* SEARCH AND FILTER */}
        <div className="ex-toolbar">

          <div className="ex-search">
            <FaSearch />

            <input
              type="text"
              aria-label="Search expenses"
              placeholder="Search expenses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button
                type="button"
                className="ex-clear-search"
                aria-label="Clear search"
                onClick={() => setSearch("")}
              >
                <FaTimes />
              </button>
            )}
          </div>

          <div className="ex-filter">
            <FaFilter />

            <select
              aria-label="Filter by event"
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
            >
              <option value="">All Events</option>

              {eventOptions.map((event) => (
                <option key={event.key} value={event.key}>
                  {event.name}
                  {event.date ? ` - ${formatDate(event.date)}` : ""}
                </option>
              ))}
            </select>
          </div>

          <button
            className="ex-btn ex-btn-primary"
            onClick={() => navigate("/add-expense")}
          >
            <FaPlus />
            Add Expense
          </button>
        </div>

        {/* EXPENSE HISTORY */}
        <div className="ex-card ex-history">

          <div className="ex-card-heading">
            <div className="ex-icon ex-red">
              <FaReceipt />
            </div>

            <div>
              <h3>Expense History</h3>
              <p>View and manage your expense records.</p>
            </div>
          </div>

          {loading ? (

            /* LOADING STATE */
            <div className="ex-empty">
              <div
                className="spinner-border text-danger"
                role="status"
              >
                <span className="visually-hidden">
                  Loading...
                </span>
              </div>

              <p>Loading expenses...</p>
            </div>

          ) : fetchError ? (

            /* ERROR STATE */
            <div className="ex-empty">
              <FaFileInvoiceDollar />

              <h3>Unable to load expenses</h3>

              <p>Please try again.</p>

              <button
                className="ex-btn ex-btn-primary"
                onClick={fetchAllExpenses}
              >
                Retry
              </button>
            </div>

          ) : filteredExpenses.length === 0 ? (

            /* EMPTY STATE */
            <div className="ex-empty">
              <FaFileInvoiceDollar />

              <h3>No Expenses Found</h3>

              <p>
                {search || eventFilter
                  ? "Try changing your search or filters."
                  : "Start tracking your event expenses."}
              </p>

              {search || eventFilter ? (
                <button
                  className="ex-btn ex-btn-outline"
                  onClick={() => {
                    setSearch("");
                    setEventFilter("");
                  }}
                >
                  Clear Filters
                </button>
              ) : (
                <button
                  className="ex-btn ex-btn-primary"
                  onClick={() => navigate("/add-expense")}
                >
                  <FaPlus />
                  Add Your First Expense
                </button>
              )}
            </div>

          ) : (
            <>
              {/* EXPENSE TABLE */}
              <div className="ex-table-wrapper">
                <table className="ex-table">
                  <thead>
                    <tr>
                      <th>Expense Name</th>
                      <th>Event</th>
                      <th>Event Date</th>
                      <th>Amount</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredExpenses.map((expense) => (
                      <tr key={expense.id}>

                        {/* EXPENSE NAME */}
                        <td data-label="Expense">
                          <div className="ex-expense-name">

                            <div className="ex-icon ex-gold">
                              <FaReceipt />
                            </div>

                            <div>
                              <strong>{expense.name}</strong>

                              {expense.notes && (
                                <small>{expense.notes}</small>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* EVENT */}
                        <td data-label="Event">
                          <span className="ex-event-tag">
                            {expense.event_name || "—"}
                          </span>
                        </td>

                        {/* DATE */}
                        <td data-label="Event Date">
                          <div className="ex-date">
                            <FaCalendarAlt />

                            {formatDate(expense.event_date)}
                          </div>
                        </td>

                        {/* AMOUNT */}
                        <td data-label="Amount">
                          <strong className="ex-text-red">
                            {formatAmount(expense.amount)}
                          </strong>
                        </td>

                        {/* ACTIONS */}
                        <td data-label="Actions">
                          <div className="ex-row-actions">

                            <button
                              type="button"
                              className="ex-action ex-blue"
                              title="Edit Expense"
                              aria-label="Edit expense"
                              disabled={deletingId === expense.id}
                              onClick={() => handleEdit(expense)}
                            >
                              <FaEdit />
                            </button>

                            <button
                              type="button"
                              className="ex-action ex-red"
                              title="Delete Expense"
                              aria-label="Delete expense"
                              disabled={Boolean(deletingId)}
                              onClick={() => handleDelete(expense.id)}
                            >
                              {deletingId === expense.id ? (
                                <span className="spinner-border spinner-border-sm" />
                              ) : (
                                <FaTrash />
                              )}
                            </button>

                          </div>
                        </td>

                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* TABLE FOOTER */}
              <div className="ex-table-footer">
                <span>
                  Showing {filteredExpenses.length} of{" "}
                  {expenses.length} expenses
                </span>

                <strong>
                  Total:{" "}
                  <span className="ex-text-red">
                    {formatAmount(filteredTotal)}
                  </span>
                </strong>
              </div>
            </>
          )}
        </div>

        {/* EDIT EXPENSE MODAL */}
        {showEditModal && editingExpense && (
          <div
            className="modal show d-block ex-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-expense-title"
          >
            <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
              <form
                className="modal-content ex-modal-content"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleUpdateExpense();
                }}
              >

                {/* MODAL HEADER */}
                <div className="ex-modal-header">
                  <div className="ex-icon ex-red">
                    <FaEdit />
                  </div>

                  <div className="flex-grow-1">
                    <h5 id="edit-expense-title">
                      Edit Expense
                    </h5>

                    <p>Update your expense information.</p>
                  </div>

                  <button
                    type="button"
                    className="ex-modal-close"
                    aria-label="Close modal"
                    disabled={isUpdating}
                    onClick={handleCloseEdit}
                  >
                    <FaTimes />
                  </button>
                </div>

                {/* MODAL BODY */}
                <div className="modal-body ex-modal-body">

                  {/* SELECTED EVENT */}
                  <div className="ex-modal-event">
                    <div className="ex-icon ex-gold">
                      <FaCalendarAlt />
                    </div>

                    <div>
                      <small>Linked Event</small>

                      <strong>
                        {editingExpense.event_name || "Event"}
                      </strong>

                      <small>
                        {formatDate(editingExpense.event_date)}
                      </small>
                    </div>
                  </div>

                  {/* EXPENSE NAME */}
                  <div className="ex-field">
                    <label htmlFor="edit-name">
                      Expense Name <span>*</span>
                    </label>

                    <input
                      id="edit-name"
                      type="text"
                      className="ex-input"
                      placeholder="Enter expense name"
                      value={formData.name}
                      disabled={isUpdating}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                    />
                  </div>

                  {/* AMOUNT */}
                  <div className="ex-field">
                    <label htmlFor="edit-amount">
                      Amount <span>*</span>
                    </label>

                    <div className="ex-amount-input">
                      <FaRupeeSign />

                      <input
                        id="edit-amount"
                        type="number"
                        min="0.01"
                        step="0.01"
                        inputMode="decimal"
                        placeholder="0.00"
                        value={formData.amount}
                        disabled={isUpdating}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            amount: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  {/* NOTES */}
                  <div className="ex-field mb-0">
                    <label htmlFor="edit-notes">
                      Notes <small>(Optional)</small>
                    </label>

                    <textarea
                      id="edit-notes"
                      className="ex-input"
                      rows={3}
                      placeholder="Additional expense details..."
                      value={formData.notes}
                      disabled={isUpdating}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          notes: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                {/* MODAL FOOTER */}
                <div className="ex-modal-footer">

                  <button
                    type="button"
                    className="ex-btn ex-btn-outline"
                    disabled={isUpdating}
                    onClick={handleCloseEdit}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="ex-btn ex-btn-primary"
                    disabled={isUpdating}
                  >
                    {isUpdating ? (
                      <>
                        <span className="spinner-border spinner-border-sm" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <FaSave />
                        Update Expense
                      </>
                    )}
                  </button>

                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default ViewExpenses;