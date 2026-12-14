
import React, { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  useLocation
} from "react-router-dom";

import {
  LayoutDashboard,
  Activity,
  Bell,
  MapPin,
  Info,
  Menu,
  X,
  CloudRain,
  Droplets,
  ShieldAlert,
  Radio,
  RefreshCw
} from "lucide-react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix default Leaflet marker icons
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow
});

const API = "http://127.0.0.1:8000";

const demoLocations = [
  { name: "Joshimath", lat: 30.56, lng: 79.56 },
  { name: "Chamoli", lat: 30.40, lng: 79.32 },
  { name: "Uttarkashi", lat: 30.73, lng: 78.45 },
  { name: "Rudraprayag", lat: 30.28, lng: 78.98 },
  { name: "Badrinath", lat: 30.74, lng: 79.49 }
];

function useProjectData() {
  const [dashboard, setDashboard] = useState(null);
  const [sensors, setSensors] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  async function loadData() {
    setLoading(true);

    try {
      const [d, s, a] = await Promise.all([
        fetch(`${API}/api/dashboard`),
        fetch(`${API}/api/sensors`),
        fetch(`${API}/api/alerts`)
      ]);

      if (!d.ok || !s.ok || !a.ok) {
        throw new Error("API request failed");
      }

      setDashboard(await d.json());
      setSensors(await s.json());
      setAlerts(await a.json());
      setError(false);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 30000);
    return () => clearInterval(timer);
  }, []);

  return {
    dashboard,
    sensors,
    alerts,
    loading,
    error,
    refresh: loadData
  };
}

function Sidebar({ open, close }) {
  const links = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard },
    { to: "/sensors", label: "Sensor Monitoring", icon: Activity },
    { to: "/alerts", label: "Alerts", icon: Bell },
    { to: "/locations", label: "Locations", icon: MapPin },
    { to: "/about", label: "About Project", icon: Info }
  ];

  return (
    <>
      {open && (
        <div className="mobile-overlay" onClick={close}></div>
      )}

      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <ShieldAlert size={25} />
          </div>
          <div>
            <h2>FLOOD DETECTOR</h2>
            <span>AI MONITORING SYSTEM</span>
          </div>
        </div>

        <div className="nav-label">MAIN MENU</div>

        <nav>
          {links.map(item => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={close}
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-indicator"></div>
          <div>
            <strong>DEMO SYSTEM</strong>
            <small>Sample data mode</small>
          </div>
        </div>
      </aside>
    </>
  );
}

function Header({ toggle, error }) {
  const location = useLocation();

  const titles = {
    "/": "Dashboard",
    "/sensors": "Sensor Monitoring",
    "/alerts": "Alert Centre",
    "/locations": "Monitoring Locations",
    "/about": "About Project"
  };

  return (
    <header className="top-header">
      <button className="menu-button" onClick={toggle}>
        <Menu size={23} />
      </button>

      <div>
        <h3>{titles[location.pathname] || "Flood Detector AI"}</h3>
        <p>Flash Flood Monitoring System</p>
      </div>

      <div className="header-status">
        <span className={`status-dot ${error ? "offline" : ""}`}></span>
        {error ? "Backend unavailable" : "Demo dashboard"}
      </div>
    </header>
  );
}

function PageHeading({ title, subtitle }) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className="stat-icon">
          <Icon size={22} />
        </div>
      </div>
      <h2>{value}</h2>
      <p>{subtitle}</p>
    </div>
  );
}

function Loading() {
  return <div className="loading">Loading project data...</div>;
}

function Overview({ data, loading, error, refresh }) {
  if (loading) return <Loading />;

  return (
    <>
      <PageHeading
        title="Flood Monitoring Dashboard"
        subtitle="Overview of demonstration monitoring conditions."
      />

      {error && (
        <div className="error-message">
          Backend unavailable. Showing limited demonstration information.
        </div>
      )}

      <div className="welcome-banner">
        <div>
          <span className="eyebrow">MONITORING OVERVIEW</span>
          <h2>Stay informed. Stay prepared.</h2>
          <p>
            A demonstration platform for monitoring environmental
            conditions in hilly regions.
          </p>
        </div>
        <CloudRain size={65} />
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Locations"
          value={data?.total_villages ?? 5}
          subtitle="Demo locations"
          icon={MapPin}
        />
        <StatCard
          title="High Risk"
          value={data?.high_risk ?? 1}
          subtitle="Sample classification"
          icon={ShieldAlert}
        />
        <StatCard
          title="Medium Risk"
          value={data?.medium_risk ?? 2}
          subtitle="Sample classification"
          icon={CloudRain}
        />
        <StatCard
          title="Low Risk"
          value={data?.low_risk ?? 2}
          subtitle="Sample classification"
          icon={Droplets}
        />
      </div>

      <div className="content-grid">
        <div className="panel">
          <div className="panel-heading">
            <h3>Rainfall Overview</h3>
            <span>Sample values</span>
          </div>

          <div className="rainfall-chart">
            {(data?.rainfall || [20, 35, 45, 60, 40, 75, 55])
              .map((value, index) => (
                <div className="bar-column" key={index}>
                  <span>{value}</span>
                  <div
                    className="bar"
                    style={{ height: `${value * 2}px` }}
                  ></div>
                  <small>{`D${index + 1}`}</small>
                </div>
              ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <h3>System Status</h3>
            <Radio size={20} />
          </div>
          <div className="system-row">
            <span>Backend connection</span>
            <strong>{error ? "Unavailable" : "Connected"}</strong>
          </div>
          <div className="system-row">
            <span>Monitoring mode</span>
            <strong>Demonstration</strong>
          </div>
          <div className="system-row">
            <span>Data source</span>
            <strong>Sample data</strong>
          </div>
          <button className="refresh-button" onClick={refresh}>
            <RefreshCw size={16} /> Refresh data
          </button>
        </div>
      </div>
    </>
  );
}

function Sensors({ sensors, loading }) {
  if (loading) return <Loading />;

  return (
    <>
      <PageHeading
        title="Sensor Monitoring"
        subtitle="Environmental readings from demonstration locations."
      />

      <div className="panel">
        <div className="panel-heading">
          <h3>Sensor Readings</h3>
          <span>Simulated readings</span>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Location</th>
                <th>Rainfall</th>
                <th>Soil Moisture</th>
                <th>Connection</th>
              </tr>
            </thead>

            <tbody>
              {sensors.map(sensor => (
                <tr key={sensor.id}>
                  <td>{sensor.name}</td>
                  <td>{sensor.rainfall} mm</td>
                  <td>{sensor.soil_moisture}%</td>
                  <td>
                    <span className="online-badge">
                      {sensor.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function Alerts({ alerts, loading }) {
  if (loading) return <Loading />;

  return (
    <>
      <PageHeading
        title="Alert Centre"
        subtitle="Demonstration risk notifications."
      />

      <div className="alert-list">
        {alerts.map(alert => (
          <div className="alert-card" key={alert.id}>
            <div className="alert-icon">
              <ShieldAlert size={24} />
            </div>
            <div className="alert-content">
              <div className="alert-top">
                <h3>{alert.village}</h3>
                <span className={`risk-badge ${alert.level.toLowerCase()}`}>
                  {alert.level}
                </span>
              </div>
              <p>{alert.message}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="demo-note">
        These are sample alerts, not official emergency warnings.
      </p>
    </>
  );
}

function Locations() {
  const [locations, setLocations] = useState(demoLocations);
  const [tileError, setTileError] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/dashboard`)
      .then(response => {
        if (!response.ok) throw new Error("API error");
        return response.json();
      })
      .then(data => {
        if (Array.isArray(data.locations) && data.locations.length > 0) {
          setLocations(data.locations);
        }
      })
      .catch(error => {
        console.log("Using demonstration locations", error);
      });
  }, []);

  return (
    <>
      <PageHeading
        title="Monitoring Locations"
        subtitle="Geographical overview of selected Uttarakhand locations."
      />

      <div className="panel map-panel">
        <div className="panel-heading">
          <h3>Uttarakhand Map</h3>
          <span>OpenStreetMap</span>
        </div>

        <div className="map-container">
          <MapContainer
            key="flood-map"
            center={[30.55, 79.20]}
            zoom={8}
            scrollWheelZoom={true}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              eventHandlers={{
                tileerror: () => setTileError(true),
                tileload: () => setTileError(false)
              }}
            />

            {locations.map(place => (
              <Marker
                key={place.name}
                position={[place.lat, place.lng]}
              >
                <Popup>
                  <strong>{place.name}</strong>
                  <br />
                  Monitoring location
                  <br />
                  Latitude: {place.lat}
                  <br />
                  Longitude: {place.lng}
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {tileError && (
          <p className="error-message">
            Map tiles could not load. Check your internet connection.
          </p>
        )}
      </div>

      <div className="location-grid">
        {locations.map(place => (
          <div className="location-card" key={place.name}>
            <MapPin size={20} />
            <h3>{place.name}</h3>
            <p>Latitude: {place.lat}</p>
            <p>Longitude: {place.lng}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function About() {
  return (
    <>
      <PageHeading
        title="About Flood Detector AI"
        subtitle="Understanding the project and its objectives."
      />

      <div className="panel about-panel">
        <div className="about-icon">
          <ShieldAlert size={38} />
        </div>
        <h2>FLOOD DETECTOR AI</h2>
        <p>
          A flash flood monitoring demonstration platform
          designed for hilly regions using multiple environmental
          data parameters.
        </p>

        <h3>Project Objectives</h3>
        <ul>
          <li>Display rainfall and soil moisture readings.</li>
          <li>Present location-wise monitoring information.</li>
          <li>Display demonstration risk notifications.</li>
          <li>Provide an interactive geographical map.</li>
        </ul>

        <div className="demo-note">
          This version uses simulated data and predefined risk
          classifications. It does not provide validated flood
          predictions or operational emergency warnings.
        </div>
      </div>
    </>
  );
}

function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const data = useProjectData();

  return (
    <div className="app-layout">
      <Sidebar
        open={menuOpen}
        close={() => setMenuOpen(false)}
      />

      <main className="main-area">
        <Header
          toggle={() => setMenuOpen(!menuOpen)}
          error={data.error}
        />

        <div className="page-container">
          <Routes>
            <Route
              path="/"
              element={
                <Overview
                  data={data.dashboard}
                  loading={data.loading}
                  error={data.error}
                  refresh={data.refresh}
                />
              }
            />

            <Route
              path="/sensors"
              element={
                <Sensors
                  sensors={data.sensors}
                  loading={data.loading}
                />
              }
            />

            <Route
              path="/alerts"
              element={
                <Alerts
                  alerts={data.alerts}
                  loading={data.loading}
                />
              }
            />

            <Route path="/locations" element={<Locations />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </div>

        <footer className="footer">
          FLOOD DETECTOR AI · Academic Demonstration Project
        </footer>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
