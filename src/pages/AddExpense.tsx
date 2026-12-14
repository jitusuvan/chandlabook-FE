import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FaWallet,
  FaReceipt,
  FaCalendarAlt,
  FaRupeeSign,
  FaPlus,
  FaInfoCircle,
  FaUndo,
  FaCheckCircle,
} from "react-icons/fa";

import AppLayout from "../layouts/AppLayout";
import useApi from "../hooks/useApi";
import PaginatedSearchSelect from "../components/ui/PaginatedSearchSelect";
import { capitalizeFirst } from "../utils/textUtils";
import "./Expense.css";

interface Event {
  id: string;
  name: string;
  date: string;
  event_type: string;
}

const AddExpense = () => {
  const navigate = useNavigate();
  const { Post } = useApi();

  const [selectedEvent, setSelectedEvent] =
    useState<Event | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    amount: "",
    notes: "",
  });

  const resetForm = () => {
    setFormData({
      name: "",
      amount: "",
      notes: "",
    });
    setSelectedEvent(null);
  };

  const formatAmount = (amount: number) =>
    amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
    });

  const handleSubmit = async () => {
    if (isSubmitting) return;

    if (!selectedEvent) {
      toast.error("Please select an event");
      return;
    }

    if (!formData.name.trim()) {
      toast.error("Please enter expense name");
      return;
    }

    const amount = Number(formData.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        event: selectedEvent.id,
        name: formData.name.trim(),
        amount,
        notes: formData.notes.trim() || null,
      };

      await Post("expense", payload);

      toast.success("Expense added successfully!");
      resetForm();
      navigate("/expenses");
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to save expense"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppLayout title="Add Expense" showBack>
      <div className="ex-page">
        {/* Banner */}
        <div className="ex-banner">
          <div>
            <span className="ex-eyebrow">
              EXPENSE MANAGEMENT
            </span>
            <h2>Add New Expense</h2>
            <p>Keep track of every celebration expense.</p>
          </div>

          <div className="ex-banner-icon">
            <FaReceipt />
          </div>
        </div>

        <div className="ex-form-grid">
          {/* Expense Form */}
          <form
            className="ex-card"
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
          >
            <div className="ex-card-heading">
              <div className="ex-icon ex-red">
                <FaReceipt />
              </div>
              <div>
                <h3>Expense Information</h3>
                <p>Enter your expense details below.</p>
              </div>
            </div>

            <div className="ex-field">
              <label>Select Event <span>*</span></label>

              <PaginatedSearchSelect
                api="events"
                getOptionLabel={(event) =>
                  `${event.name} - ${new Date(
                    event.date
                  ).toLocaleDateString("en-IN")}`
                }
                onSelect={(event) => setSelectedEvent(event)}
                value={selectedEvent}
                placeholder="Search and select event..."
              />
            </div>

            {selectedEvent && (
              <div className="ex-selected-event">
                <FaCheckCircle />
                <div>
                  <strong>{selectedEvent.name}</strong>
                  <small>
                    {selectedEvent.event_type}
                  </small>
                </div>
              </div>
            )}

            <div className="ex-field">
              <label htmlFor="expense-name">
                Expense Name <span>*</span>
              </label>

              <input
                id="expense-name"
                className="ex-input"
                type="text"
                placeholder="e.g. Decoration, Catering, Lighting"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    name: capitalizeFirst(e.target.value),
                  }))
                }
              />
            </div>

            <div className="ex-field">
              <label htmlFor="expense-amount">
                Amount <span>*</span>
              </label>

              <div className="ex-amount-input">
                <FaRupeeSign />

                <input
                  id="expense-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      amount: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="ex-field">
              <label htmlFor="expense-notes">
                Notes
                <small> (Optional)</small>
              </label>

              <textarea
                id="expense-notes"
                className="ex-input"
                rows={4}
                placeholder="Enter additional expense details..."
                value={formData.notes}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    notes: capitalizeFirst(e.target.value),
                  }))
                }
              />
            </div>

            <div className="ex-info">
              <FaInfoCircle />
              <span>
                Your expense will be automatically linked
                to the selected event.
              </span>
            </div>

            <div className="ex-form-actions">
              <button
                type="button"
                className="ex-btn ex-btn-outline"
                onClick={resetForm}
                disabled={isSubmitting}
              >
                <FaUndo /> Clear
              </button>

              <button
                type="submit"
                className="ex-btn ex-btn-primary"
                disabled={isSubmitting}
              >
                <FaPlus />
                {isSubmitting
                  ? "Adding Expense..."
                  : "Add Expense"}
              </button>
            </div>
          </form>

          {/* Live Preview */}
          <aside className="ex-card ex-preview">
            <div className="ex-card-heading">
              <div className="ex-icon ex-red">
                <FaWallet />
              </div>
              <div>
                <h3>Expense Preview</h3>
                <p>Review your expense details.</p>
              </div>
            </div>

            <div className="ex-preview-amount">
              <div className="ex-preview-wallet">
                <FaWallet />
              </div>
              <span>Total Amount</span>
              <h2>
                {formatAmount(Number(formData.amount) || 0)}
              </h2>
            </div>

            <div className="ex-preview-row">
              <span>Expense Name</span>
              <strong>
                {formData.name || "Not entered"}
              </strong>
            </div>

            <div className="ex-preview-row">
              <span>
                <FaCalendarAlt /> Selected Event
              </span>
              <strong>
                {selectedEvent?.name || "Not selected"}
              </strong>
            </div>

            <div className="ex-preview-row">
              <span>Notes</span>
              <strong>
                {formData.notes || "No additional notes"}
              </strong>
            </div>
          </aside>
        </div>
      </div>
    </AppLayout>
  );
};

export default AddExpense;