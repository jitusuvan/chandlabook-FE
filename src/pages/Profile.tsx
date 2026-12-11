import { useState, useEffect, useContext } from "react";
import { FaUser, FaRegEnvelope, FaSignOutAlt, FaUserCircle } from "react-icons/fa";
import AppLayout from "../layouts/AppLayout";
import useApi from "../hooks/useApi";
import AuthContext from "../contexts/AuthContext";
import "./Profile.css";

interface User {
  id: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
}

const Profile = () => {
  const { Get } = useApi();
  const { user, logOutUser } = useContext(AuthContext);
  const [userData, setUserData] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const userId = user?.user_id;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setUserData(null);
    if (!userId) {
      setLoading(false);
      setError("Please sign in to view your profile.");
      return;
    }
    const fetchUserData = async () => {
      try {
        const data = await Get("userProfile", userId);
        if (!data) throw new Error("Profile unavailable");
        if (active) setUserData(data);
      } catch (err) {
        console.error("Failed to fetch user data", err);
        if (active) setError("Unable to load your profile. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchUserData();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, retry]);

  const name = [userData?.first_name, userData?.last_name].filter(Boolean).join(" ") || userData?.username || "User";
  return (
    <AppLayout title="Profile" showBack>
      <div className="cb-profile">
        <section className="cb-profile-banner">
          <div className="cb-profile-banner-icon"><FaUserCircle /></div>
          <div><h1>My Profile</h1><p>View your account and personal information.</p></div>
        </section>
        {loading ? <div className="cb-profile-card cb-profile-status" role="status">Loading profile...</div> : error ? (
          <div className="cb-profile-card cb-profile-status" role="alert"><p>{error}</p>{userId && <button type="button" className="cb-profile-retry" onClick={() => setRetry(n => n + 1)}>Try again</button>}</div>
        ) : (
          <section className="cb-profile-card">
            <div className="cb-profile-identity">
              <div className="cb-profile-avatar">{name.charAt(0).toUpperCase()}</div>
              <h2>{name}</h2><p>{userData?.email}</p>
            </div>
            <div className="cb-profile-heading"><h3>Personal Information</h3><span>Read only</span></div>
            <div className="cb-profile-grid">
              <label className="cb-profile-field">First Name<div className="cb-profile-input"><FaUser aria-hidden="true"/><input value={userData?.first_name || ""} readOnly /></div></label>
              <label className="cb-profile-field">Last Name<div className="cb-profile-input"><FaUser aria-hidden="true"/><input value={userData?.last_name || ""} readOnly /></div></label>
              <label className="cb-profile-field cb-profile-wide">Email Address<div className="cb-profile-input"><FaRegEnvelope aria-hidden="true"/><input type="email" value={userData?.email || ""} readOnly /></div></label>
            </div>
          </section>
        )}
        <section className="cb-profile-card cb-profile-session">
          <div><h3>Account Session</h3><p>Sign out of your ChandlaBook account.</p></div>
          <button type="button" className="cb-profile-logout" onClick={() => logOutUser()}><FaSignOutAlt aria-hidden="true"/> Logout</button>
        </section>
      </div>
    </AppLayout>
  );
};
export default Profile;
