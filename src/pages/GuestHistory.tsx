import { FaUsers, FaFileExcel, FaDownload, FaUpload } from "react-icons/fa";
import "./GuestHistory.css";
import React, { useState, useRef } from "react";

import AppLayout from "../layouts/AppLayout";
import useApi from "../hooks/useApi";
import GuestList from "../pages/GuestList";
import GuestRecords from "../pages/GuestRecords";

interface Guest {
  id: string;
  first_name: string;
  last_name: string;
  surname: string;
  mobile_no: string;
  city: string;
  guest_name?: string;
}

interface GuestSummary {
  aavel_total: number;
  mukel_total: number;
  difference: number;
}

const GuestHistory = () => {
  const { GetPaginatedData, Post } = useApi();

  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [summary, setSummary] = useState<GuestSummary | null>(null);

  // CSV Import States
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  // const [csvPreview, setCsvPreview] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusType, setStatusType] = useState<"info" | "success" | "error">(
    "info",
  );
  const [, setCsvContent] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSelectGuest = async (guest: Guest) => {
    setSelectedGuest(guest);
    try {
      const result = await GetPaginatedData("guestRecord", {
        queryParams: { guest: guest.id },
      });

      if (result.data && result.data.length > 0) {
        const firstResult = result.data[0];
        if (firstResult.aavel_total !== undefined) {
          setSummary({
            aavel_total: firstResult.aavel_total,
            mukel_total: firstResult.mukel_total,
            difference: firstResult.difference,
          });
        }

        // Update guest with guest_name if available
        const recordWithGuestName = result.data.find(
          (record: any) => record.guest_name,
        );
        if (recordWithGuestName && recordWithGuestName.guest_name) {
          setSelectedGuest((prev) =>
            prev
              ? { ...prev, guest_name: recordWithGuestName.guest_name }
              : null,
          );
        }
      }
    } catch (error) {
      console.error("Failed to fetch records", error);
    }
  };

  const handleBackClick = () => {
    if (selectedGuest) {
      setSelectedGuest(null);
      setSummary(null);
    } else {
      // Default back behavior when no guest selected
      window.history.back();
    }
  };

  // CSV Import Functions

  const importData = async () => {
    if (!selectedFile) {
      showStatus("No file selected", "error");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    setStatusMessage("Importing...");
    setStatusType("info");

    try {
      const response = await Post("bulkImportRecord", formData);
      const result = response.data;

      showStatus(
        `✅ Success: ${result.guests_created || 0} guests + ${result.records_created || 0} records created! Closing...`,
        "success",
      );

      // Auto close modal and refresh WITHOUT splashscreen
      setTimeout(() => {
        toggleImportModal();
        window.location.href = window.location.pathname; // Soft refresh - no splashscreen
      }, 2000);
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.error ||
        error.response?.data?.detail ||
        error.message ||
        "Unknown error";
      showStatus(`❌ Error: ${errorMsg}`, "error");
    }
  };

  const showStatus = (message: string, type: "info" | "success" | "error") => {
    setStatusMessage(message);
    setStatusType(type);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;

    setSelectedFile(file);

    setStatusMessage("");
  };

  const toggleImportModal = () => {
    setShowImportModal(!showImportModal);
    if (!showImportModal) {
      setSelectedFile(null);
      // setCsvPreview([]);
      setStatusMessage("");
      setCsvContent("");
    }
  };

  return (
    <AppLayout
      title={
        selectedGuest
          ? selectedGuest.guest_name ||
            `${selectedGuest.first_name}  ${selectedGuest.surname}`
          : "Guest Directory"
      }
      showBack
      onBackClick={handleBackClick}
    >
      {!selectedGuest ? (
        <div>
          <div className="gh-banner"><div><small>GUEST MANAGEMENT</small><h2>Guest Directory</h2><p>Manage guests and their contribution history.</p></div><FaUsers size={38}/></div>
          <div className="gh-card gh-import"><div className="gh-person"><span className="gh-avatar"><FaFileExcel/></span><div><strong>Bulk Import Guests</strong><p>Import guests and contribution records.</p></div></div><div className="gh-actions"><a className="gh-btn" href="/sampleformat.xlsx" download="sample.xlsx"><FaDownload/> Download Sample</a><button className="gh-btn gh-primary" onClick={toggleImportModal}><FaUpload/> Import Excel</button></div></div>
          {/* Guest List */}
          <GuestList onSelectGuest={handleSelectGuest} />
        </div>
      ) : (
        <GuestRecords guest={selectedGuest} summary={summary} />
      )}

      {showImportModal && <div className="modal show d-block gh-modal" role="dialog" aria-modal="true" aria-label="Import guests"><div className="modal-dialog modal-dialog-centered"><div className="modal-content"><div className="modal-header"><h5>Import Guest Records</h5><button className="btn-close" onClick={toggleImportModal} disabled={statusMessage === "Importing..."}/></div><div className="modal-body"><p className="text-muted">Upload your completed Excel template (.xlsx).</p><input ref={fileInputRef} type="file" accept=".xlsx" onChange={handleFileSelect} className="form-control" disabled={statusMessage === "Importing..."}/>{selectedFile && <p className="mt-2">{selectedFile.name}</p>}{statusMessage && <div role="status" className={`alert mt-3 alert-${statusType === "error" ? "danger" : statusType === "success" ? "success" : "info"}`}>{statusMessage}</div>}</div><div className="modal-footer"><button className="gh-btn" onClick={toggleImportModal} disabled={statusMessage === "Importing..."}>Cancel</button><button className="gh-btn gh-primary" onClick={importData} disabled={!selectedFile || statusMessage === "Importing..." || statusType === "success" && !!statusMessage}>Import Data</button></div></div></div></div>}
    </AppLayout>
  );
};

export default GuestHistory;
