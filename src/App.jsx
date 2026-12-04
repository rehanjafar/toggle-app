import { useState, useEffect } from "react";
import "./styles.css";
import ProfileGate from "./components/ProfileGate.jsx";
import TrackerApp from "./components/TrackerApp.jsx";
import { loadProfiles, readStorage, writeStorage } from "./lib/storage.js";

const ACTIVE_PROFILE_KEY = "toggle-active-profile";

export default function App() {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const last = readStorage(ACTIVE_PROFILE_KEY, "sessionStorage");
    if (last && loadProfiles().some((p) => p.name === last)) setProfile(last);
  }, []);

  function enter(name) {
    writeStorage(ACTIVE_PROFILE_KEY, name, "sessionStorage");
    setProfile(name);
  }
  function switchProfile() {
    writeStorage(ACTIVE_PROFILE_KEY, null, "sessionStorage");
    setProfile(null);
  }

  return profile ? (
    <TrackerApp key={profile} profile={profile} onSwitchProfile={switchProfile} />
  ) : (
    <ProfileGate onEnter={enter} />
  );
}
