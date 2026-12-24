import React, { useEffect, useState } from "react";
import {
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  Home as HomeIcon,
  Building2,
  Heart,
  MessageCircle,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Search,
  MapPin,
  Menu,
  X,
  Plus,
  CheckCircle,
  ShieldCheck,
} from "lucide-react";
import api from "./api";
import { AuthProvider, useAuth } from "./Auth";
const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
function Guard({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="center">Loading RentNest…</div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" />;
  return children;
}
function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  return (
    <header className="nav">
      <Link className="brand" to="/">
        <span className="brand-icon">R</span>RentNest
      </Link>
      <button className="mobile" onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
      <nav className={open ? "navlinks show" : "navlinks"}>
        <Link to="/">Home</Link>
        <Link to="/properties">Explore homes</Link>
        {user && <Link to="/dashboard">Dashboard</Link>}
        {user ? (
          <>
            <span className="muted">Hi, {user.name.split(" ")[0]}</span>
            <button className="btn small outline" onClick={logout}>
              <LogOut size={15} /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link className="btn small" to="/register">
              Get started
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
function Footer() {
  return (
    <footer>
      <div>
        <b className="brand light">
          <span className="brand-icon">R</span>RentNest
        </b>
        <p>Find Your Space. Feel at Home.</p>
      </div>
      <p>© {new Date().getFullYear()} RentNest. Built for better renting.</p>
    </footer>
  );
}
function PropertyCard({ p }) {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const save = async () => {
    if (!user) return alert("Please login as a tenant first");
    try {
      setBusy(true);
      await api.post(`/wishlist/${p.id}`);
      alert("Added to wishlist");
    } catch (e) {
      alert(e.response?.data?.message || "Could not save");
    } finally {
      setBusy(false);
    }
  };
  return (
    <article className="property">
      <Link to={`/properties/${p.id}`}>
        <img
          src={
            p.images?.[0] ||
            "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900"
          }
          alt={p.title}
        />
      </Link>
      <div className="property-body">
        <div className="row between">
          <span className="tag">
            {p.listingType} · {p.category}
          </span>
          <button className="icon-btn" onClick={save} disabled={busy}>
            <Heart size={18} />
          </button>
        </div>
        <h3>{p.title}</h3>
        <p className="muted">
          <MapPin size={14} /> {p.locality}, {p.city}
        </p>
        <div className="row between">
          <strong className="price">
            {money(p.listingType === "Rent" ? p.rent : p.salePrice)}
            {p.listingType === "Rent" && <small>/month</small>}
          </strong>
          <span className="muted">{p.bhk || p.carpetArea + " sq.ft."}</span>
        </div>
        <Link className="btn full" to={`/properties/${p._id}`}>
          View details
        </Link>
      </div>
    </article>
  );
}
function Home() {
  const [properties, setProperties] = useState([]);
  const [city, setCity] = useState("");
  useEffect(() => {
    api
      .get("/properties")
      .then((r) => setProperties(r.data.slice(0, 3)))
      .catch(() => {});
  }, []);
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">A BETTER WAY TO FIND HOME</span>
          <h1>
            Find your perfect place
            <br />
            <em>to call home.</em>
          </h1>
          <p>
            Discover verified spaces, connect directly with owners, and make
            your next move with confidence.
          </p>
          <div className="searchbox">
            <MapPin />
            <input
              placeholder="Enter city or locality"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
            <Link
              className="btn"
              to={`/properties${city ? "?city=" + encodeURIComponent(city) : ""}`}
            >
              <Search size={17} /> Search homes
            </Link>
          </div>
          <div className="hero-stats">
            <span>
              <b>Verified</b> property owners
            </span>
            <span>
              <b>Simple</b> visit requests
            </span>
            <span>
              <b>Direct</b> communication
            </span>
          </div>
        </div>
        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200"
            alt="Modern home"
          />
        </div>
      </section>
      <section className="section">
        <div className="section-head">
          <div>
            <span className="eyebrow">HANDPICKED FOR YOU</span>
            <h2>Explore featured properties</h2>
            <p className="muted">Spaces that could be your next home.</p>
          </div>
          <Link to="/properties" className="text-link">
            View all properties →
          </Link>
        </div>
        <div className="cards">
          {properties.length ? (
            properties.map((p) => <PropertyCard key={p.id} p={p} />)
          ) : (
            <div className="empty">
              New listings will appear here once an owner publishes an approved
              property.
            </div>
          )}
        </div>
      </section>
      <section className="benefits">
        <span className="eyebrow">WHY RENTNEST</span>
        <h2>Move forward with confidence.</h2>
        <div className="benefit-grid">
          <div>
            <ShieldCheck />
            <h3>Verified listings</h3>
            <p>Listings are reviewed before they appear publicly.</p>
          </div>
          <div>
            <MessageCircle />
            <h3>Direct connection</h3>
            <p>Send enquiries and coordinate with property owners.</p>
          </div>
          <div>
            <CalendarDays />
            <h3>Easy visits</h3>
            <p>Request and track property visits in one place.</p>
          </div>
        </div>
      </section>
      <section className="cta">
        <div>
          <span className="eyebrow">HAVE A PROPERTY?</span>
          <h2>Let the right tenant find you.</h2>
          <p>
            List your property and manage enquiries from one simple dashboard.
          </p>
        </div>
        <Link className="btn white" to="/register">
          List your property
        </Link>
      </section>
      <Footer />
    </>
  );
}
function Properties() {
  const [data, setData] = useState([]),
    [filters, setFilters] = useState({
      keyword: "",
      city: new URLSearchParams(location.search).get("city") || "",
      category: "",
      listingType: "",
      minPrice: "",
      maxPrice: "",
    }),
    [loading, setLoading] = useState(false);
  const change = (e) =>
    setFilters({ ...filters, [e.target.name]: e.target.value });
  const search = async (e) => {
    e?.preventDefault();
    setLoading(true);
    try {
      const r = await api.get("/properties", {
        params: Object.fromEntries(
          Object.entries(filters).filter(([, v]) => v),
        ),
      });
      setData(r.data);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    search();
  }, []);
  return (
    <main className="section page">
      <span className="eyebrow">DISCOVER YOUR NEXT PLACE</span>
      <h1>Find a space that fits.</h1>
      <form className="filters" onSubmit={search}>
        <input
          name="keyword"
          placeholder="Keyword"
          value={filters.keyword}
          onChange={change}
        />
        <input
          name="city"
          placeholder="City"
          value={filters.city}
          onChange={change}
        />
        <select name="category" value={filters.category} onChange={change}>
          <option value="">All categories</option>
          <option>Residential</option>
          <option>Commercial</option>
          <option>Land/Plot</option>
        </select>
        <select
          name="listingType"
          value={filters.listingType}
          onChange={change}
        >
          <option value="">Rent or sale</option>
          <option>Rent</option>
          <option>Sale</option>
        </select>
        <input
          name="minPrice"
          type="number"
          placeholder="Min price"
          value={filters.minPrice}
          onChange={change}
        />
        <input
          name="maxPrice"
          type="number"
          placeholder="Max price"
          value={filters.maxPrice}
          onChange={change}
        />
        <button className="btn">
          <Search size={16} /> Search
        </button>
      </form>
      <p className="muted">
        {loading ? "Searching…" : `${data.length} approved properties found`}
      </p>
      <div className="cards">
        {data.map((p) => (
          <PropertyCard key={p.id} p={p} />
        ))}
      </div>
    </main>
  );
}
function PropertyDetails() {
  const { id } = useParams(),
    [p, setP] = useState(null),
    [visit, setVisit] = useState(false),
    [visitDate, setVisitDate] = useState(""),
    [message, setMessage] = useState("I am interested in this property."),
    { user } = useAuth();
  useEffect(() => {
    api
      .get(`/properties/${id}`)
      .then((r) => setP(r.data))
      .catch(() => setP(false));
  }, [id]);
  if (p === null) return <div className="center">Loading property…</div>;
  if (!p) return <div className="center">Property not found.</div>;
  const enquire = async () => {
    if (!user) return alert("Please login first");
    try {
      await api.post("/enquiries", { propertyId: id, message });
      alert("Enquiry sent to owner");
    } catch (e) {
      alert(e.response?.data?.message || "Unable to send enquiry");
    }
  };
  const book = async () => {
    try {
      await api.post("/bookings", {
        propertyId: id,
        visitDate,
        contactDetails: user?.phone || "",
      });
      alert("Visit request submitted");
      setVisit(false);
    } catch (e) {
      alert(e.response?.data?.message || "Unable to request visit");
    }
  };
  return (
    <main className="section page">
      <div className="detail-grid">
        <div>
          <img
            className="detail-image"
            src={
              p.images?.[0] ||
              "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200"
            }
          />
          <div className="detail-thumbs">
            {(p.images || []).slice(1, 4).map((x, i) => (
              <img key={i} src={x} />
            ))}
          </div>
        </div>
        <div>
          <span className="tag">
            {p.listingType} · {p.category}
          </span>
          <h1>{p.title}</h1>
          <p className="muted">
            <MapPin size={16} /> {p.address}, {p.locality}, {p.city}, {p.state}{" "}
            - {p.pincode}
          </p>
          <h2 className="price">
            {money(p.listingType === "Rent" ? p.rent : p.salePrice)}
            {p.listingType === "Rent" && <small>/month</small>}
          </h2>
          <p>{p.description}</p>
          <div className="specs">
            <span>
              <b>{p.bhk || "—"}</b>BHK
            </span>
            <span>
              <b>{p.carpetArea || "—"}</b>sq.ft.
            </span>
            <span>
              <b>{p.furnishing}</b>Furnishing
            </span>
          </div>
          <h3>Property details</h3>
          <p>
            Security deposit: {money(p.securityDeposit)} · Maintenance:{" "}
            {money(p.maintenanceCharges)}
          </p>
          <p>Amenities: {(p.amenities || []).join(", ") || "Not specified"}</p>
          <div className="owner-card">
            <b>Listed by {p.ownerId?.name || "Property owner"}</b>
            <p className="muted">{p.ownerId?.phone || ""}</p>
            <button className="btn full" onClick={enquire}>
              Send enquiry
            </button>
            <button
              className="btn full outline"
              onClick={() => setVisit(!visit)}
            >
              Request a visit
            </button>
            {visit && (
              <div className="visit-form">
                <label>Preferred visit date</label>
                <input
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                />
                <button
                  className="btn full"
                  disabled={!visitDate}
                  onClick={book}
                >
                  Submit request
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
function AuthPage({ register = false }) {
  const { login, register: signup } = useAuth(),
    nav = useNavigate(),
    [form, setForm] = useState({
      name: "",
      email: "",
      phone: "",
      password: "",
      confirm: "",
      role: "tenant",
    }),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const ch = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (register && form.password !== form.confirm)
      return setError("Passwords do not match");
    setBusy(true);
    try {
      const u = register ? await signup(form) : await login(form);
      nav(
        u.role === "admin"
          ? "/admin"
          : u.role === "owner"
            ? "/owner"
            : "/dashboard",
      );
    } catch (e) {
      setError(e.response?.data?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow">
          {register ? "JOIN RENTNEST" : "WELCOME BACK"}
        </span>
        <h1>{register ? "Create your account" : "Sign in to RentNest"}</h1>
        <p className="muted">
          {register
            ? "Find a home or manage your property."
            : "Access your property dashboard."}
        </p>
        {register && (
          <>
            <input
              required
              name="name"
              placeholder="Full name"
              value={form.name}
              onChange={ch}
            />
            <input
              required
              name="phone"
              placeholder="Phone number"
              value={form.phone}
              onChange={ch}
            />
            <select name="role" value={form.role} onChange={ch}>
              <option value="tenant">I am a tenant</option>
              <option value="owner">I am a property owner</option>
            </select>
          </>
        )}
        <input
          required
          type="email"
          name="email"
          placeholder="Email address"
          value={form.email}
          onChange={ch}
        />
        <input
          required
          minLength="8"
          type="password"
          name="password"
          placeholder="Password (minimum 8 characters)"
          value={form.password}
          onChange={ch}
        />
        {register && (
          <input
            required
            type="password"
            name="confirm"
            placeholder="Confirm password"
            value={form.confirm}
            onChange={ch}
          />
        )}
        {error && <p className="error">{error}</p>}
        <button className="btn full" disabled={busy}>
          {busy ? "Please wait…" : register ? "Create account" : "Login"}
        </button>
        <p className="muted center">
          {register ? "Already registered? " : "New to RentNest? "}
          <Link className="text-link" to={register ? "/login" : "/register"}>
            {register ? "Login" : "Create account"}
          </Link>
        </p>
      </form>
    </main>
  );
}
function DashboardShell({ children, role }) {
  const { user, logout } = useAuth();
  const links =
    role === "owner"
      ? [
          ["Overview", "/owner"],
          ["My properties", "/owner/properties"],
          ["Add property", "/owner/add"],
          ["Enquiries", "/owner/enquiries"],
          ["Visit requests", "/owner/bookings"],
        ]
      : role === "admin"
        ? [
            ["Overview", "/admin"],
            ["Users", "/admin/users"],
            ["Properties", "/admin/properties"],
            ["Visit requests", "/admin/bookings"],
          ]
        : [
            ["Overview", "/dashboard"],
            ["Browse properties", "/properties"],
            ["Wishlist", "/wishlist"],
            ["Enquiries", "/enquiries"],
            ["Visit requests", "/bookings"],
          ];
  return (
    <div className="dash">
      <aside className="sidebar">
        <Link className="brand" to="/">
          {" "}
          <span className="brand-icon">R</span>RentNest
        </Link>
        <p className="side-label">{role} workspace</p>
        {links.map(([n, u]) => (
          <Link key={u} to={u}>
            {n}
          </Link>
        ))}
        <button onClick={logout}>
          <LogOut size={16} /> Sign out
        </button>
      </aside>
      <section className="dash-main">
        <div className="dash-top">
          <div>
            <span className="eyebrow">{role.toUpperCase()} PORTAL</span>
            <h2>Hello, {user?.name}</h2>
          </div>
          <Link className="btn small outline" to="/">
            View website
          </Link>
        </div>
        {children}
      </section>
    </div>
  );
}
function Stats({ data }) {
  return (
    <div className="stats">
      {Object.entries(data || {}).map(([k, v]) => (
        <div className="stat" key={k}>
          <span>{k.replace(/([A-Z])/g, " $1")}</span>
          <b>{v}</b>
        </div>
      ))}
    </div>
  );
}
function TenantDash() {
  const [d, setD] = useState({});
  useEffect(() => {
    api.get("/tenant/dashboard").then((r) => setD(r.data));
  }, []);
  return (
    <DashboardShell role="tenant">
      <h1>Your dashboard</h1>
      <Stats data={d} />
      <div className="quick">
        <Link to="/properties">Explore properties →</Link>
        <Link to="/wishlist">View wishlist →</Link>
        <Link to="/bookings">Track visits →</Link>
      </div>
    </DashboardShell>
  );
}
function OwnerDash() {
  const [d, setD] = useState({});
  useEffect(() => {
    api.get("/owner/dashboard").then((r) => setD(r.data));
  }, []);
  return (
    <DashboardShell role="owner">
      <h1>Owner overview</h1>
      <div className="notice">
        Owner verification: <b>{d.verificationStatus || "Loading"}</b>. Your
        listings become public after administrator approval.
      </div>
      <Stats data={d} />
      <Link className="btn" to="/owner/add">
        <Plus size={16} /> Add a property
      </Link>
    </DashboardShell>
  );
}
function AdminDash() {
  const [d, setD] = useState({});
  useEffect(() => {
    api.get("/admin/dashboard").then((r) => setD(r.data));
  }, []);
  return (
    <DashboardShell role="admin">
      <h1>Platform overview</h1>
      <Stats data={d} />
      <div className="quick">
        <Link to="/admin/users">Review owners →</Link>
        <Link to="/admin/properties">Review properties →</Link>
        <Link to="/admin/bookings">Manage visits →</Link>
      </div>
    </DashboardShell>
  );
}
function PropertyForm() {
  const nav = useNavigate(),
    [f, setF] = useState({
      title: "",
      description: "",
      category: "Residential",
      listingType: "Rent",
      bhk: "2 BHK",
      furnishing: "Semi-Furnished",
      carpetArea: 1000,
      rent: 15000,
      salePrice: 0,
      securityDeposit: 30000,
      maintenanceCharges: 1000,
      address: "",
      locality: "",
      city: "Tirupati",
      state: "Andhra Pradesh",
      pincode: "517501",
      contactName: "",
      contactPhone: "",
      amenities: "Parking, Lift",
      images: "",
    }),
    [err, setErr] = useState("");
  const ch = (e) => setF({ ...f, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/properties", {
        ...f,
        amenities: f.amenities
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        images: f.images
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
      });
      alert("Property submitted for admin approval");
      nav("/owner/properties");
    } catch (e) {
      setErr(e.response?.data?.message || "Unable to save property");
    }
  };
  return (
    <DashboardShell role="owner">
      <h1>Add property</h1>
      {err && <p className="error">{err}</p>}
      <form className="form-grid panel" onSubmit={submit}>
        {[
          ["title", "Property title"],
          ["description", "Description"],
          ["address", "Building / street address"],
          ["locality", "Locality"],
          ["city", "City"],
          ["state", "State"],
          ["pincode", "PIN code"],
          ["carpetArea", "Carpet area (sq.ft.)"],
          ["rent", "Monthly rent"],
          ["salePrice", "Sale price"],
          ["securityDeposit", "Security deposit"],
          ["maintenanceCharges", "Maintenance charges"],
          ["contactName", "Contact person"],
          ["contactPhone", "Contact phone"],
          ["amenities", "Amenities (comma separated)"],
          ["images", "Image URLs (comma separated)"],
        ].map(([n, l]) => (
          <label
            key={n}
            className={n === "description" || n === "images" ? "wide" : ""}
          >
            {l}
            <input
              required={[
                "title",
                "description",
                "address",
                "locality",
                "city",
                "state",
                "pincode",
              ].includes(n)}
              name={n}
              value={f[n]}
              onChange={ch}
            />
          </label>
        ))}
        <label>
          Category
          <select name="category" value={f.category} onChange={ch}>
            <option>Residential</option>
            <option>Commercial</option>
            <option>Land/Plot</option>
          </select>
        </label>
        <label>
          Listing type
          <select name="listingType" value={f.listingType} onChange={ch}>
            <option>Rent</option>
            <option>Sale</option>
          </select>
        </label>
        <label>
          BHK
          <input name="bhk" value={f.bhk} onChange={ch} />
        </label>
        <label>
          Furnishing
          <select name="furnishing" value={f.furnishing} onChange={ch}>
            <option>Furnished</option>
            <option>Semi-Furnished</option>
            <option>Unfurnished</option>
            <option>Not Applicable</option>
          </select>
        </label>
        <button className="btn">Submit for verification</button>
      </form>
    </DashboardShell>
  );
}
function OwnerProperties() {
  const [d, setD] = useState([]),
    load = () => api.get("/owner/properties").then((r) => setD(r.data));
  useEffect(() => {
    load();
  }, []);
  const del = async (id) => {
    if (confirm("Delete this property?")) {
      await api.delete("/properties/" + id);
      load();
    }
  };
  return (
    <DashboardShell role="owner">
      <h1>My properties</h1>
      <Link className="btn" to="/owner/add">
        Add property
      </Link>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Property</th>
              <th>City</th>
              <th>Status</th>
              <th>Availability</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {d.map((p) => (
              <tr key={p.id}>
                <td>{p.title}</td>
                <td>{p.city}</td>
                <td>
                  <span className="tag">{p.verificationStatus}</span>
                </td>
                <td>{p.availability}</td>
                <td>
                  <button className="text-link" onClick={() => del(p.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
function AdminList({ type }) {
  const [rows, setRows] = useState([]),
    [note, setNote] = useState("");
  const load = () =>
    api
      .get(
        type === "users"
          ? "/admin/users"
          : type === "properties"
            ? "/admin/properties"
            : "/admin/bookings",
      )
      .then((r) => setRows(r.data));
  useEffect(() => {
    load();
  }, [type]);
  const verify = async (id, status) => {
    const path =
      type === "users"
        ? `/admin/users/${id}/verify`
        : `/admin/properties/${id}/verify`;
    await api.put(path, { status});
    load();
  };
  return (
    <DashboardShell role="admin">
      <h1>
        {type === "users"
          ? "Users & owner verification"
          : type === "properties"
            ? "Property approvals"
            : "Visit requests"}
      </h1>
      <input
        className="note-input"
        placeholder="Optional verification note"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Record</th>
              <th>Details</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => (
              <tr key={x.id}>
                <td>
                  {x.name || x.title || x.propertyId?.title || "Visit request"}
                </td>
                <td>
                  {x.email || x.city || x.tenantId?.name || ""}{" "}
                  {x.role && `· ${x.role}`}
                </td>
                <td>
                  <span className="tag">
                    {x.verificationStatus || x.status}
                  </span>
                </td>
                <td>
                  {type !== "bookings" && (
                    <>
                      <button
                        className="approve"
                        onClick={() => verify(x.id, "approved")}
                      >
                        Approve
                      </button>{" "}
                      <button
                        className="reject"
                        onClick={() => verify(x.id, "rejected")}
                      >
                        Reject
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
function DataList({ type }) {
  const [rows, setRows] = useState([]);
  const load = () =>
    api
      .get(
        type === "wishlist"
          ? "/wishlist"
          : type === "enquiries"
            ? "/enquiries"
            : "/bookings",
      )
      .then((r) => setRows(r.data));
  useEffect(() => {
    load();
  }, [type]);
  const update = async (id, status) => {
    await api.put(`/${type}/${id}`, { status });
    load();
  };
  return (
    <DashboardShell role="tenant">
      <h1>{type[0].toUpperCase() + type.slice(1)}</h1>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Property</th>
              <th>Location / Person</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => (
              <tr key={x.id}>
                <td>{x.title || x.propertyId?.title || "Saved property"}</td>
                <td>{x.city || x.propertyId?.city || x.ownerId?.name || ""}</td>
                <td>{x.status || "Saved"}</td>
                <td>
                  {type === "wishlist" ? (
                    <button
                      className="text-link"
                      onClick={async () => {
                        await api.delete("/wishlist/" + x.id);
                        load();
                      }}
                    >
                      Remove
                    </button>
                  ) : type === "bookings" && x.status === "pending" ? (
                    <button
                      className="text-link"
                      onClick={() => update(x.id, "cancelled")}
                    >
                      Cancel
                    </button>
                  ) : (
                    ""
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
function EnquiriesOwner() {
  const [rows, setRows] = useState([]),
    load = () => api.get("/enquiries").then((r) => setRows(r.data));
  useEffect(() => {
    load();
  }, []);
  const set = async (id, status) => {
    await api.put("/enquiries/" + id, { status });
    load();
  };
  return (
    <DashboardShell role="owner">
      <h1>Tenant enquiries</h1>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Tenant</th>
              <th>Property</th>
              <th>Message</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e._id}>
                <td>{e.tenantId?.name}</td>
                <td>{e.propertyId?.title}</td>
                <td>{e.message}</td>
                <td>{e.status}</td>
                <td>
                  <button
                    className="approve"
                    onClick={() => set(e._id, "accepted")}
                  >
                    Accept
                  </button>{" "}
                  <button
                    className="reject"
                    onClick={() => set(e._id, "rejected")}
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
function OwnerBookings() {
  const [rows, setRows] = useState([]),
    load = () => api.get("/bookings").then((r) => setRows(r.data));
  useEffect(() => {
    load();
  }, []);
  const set = async (id, status) => {
    await api.put("/bookings/" + id, { status });
    load();
  };
  return (
    <DashboardShell role="owner">
      <h1>Property visit requests</h1>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Tenant</th>
              <th>Property</th>
              <th>Visit date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b._id}>
                <td>{b.tenantId?.name}</td>
                <td>{b.propertyId?.title}</td>
                <td>{new Date(b.visitDate).toLocaleDateString()}</td>
                <td>{b.status}</td>
                <td>
                  <button
                    className="approve"
                    onClick={() => set(b._id, "approved")}
                  >
                    Approve
                  </button>{" "}
                  <button
                    className="reject"
                    onClick={() => set(b._id, "rejected")}
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
function RedirectDash() {
  const { user } = useAuth();
  return (
    <Navigate
      to={
        user?.role === "admin"
          ? "/admin"
          : user?.role === "owner"
            ? "/owner"
            : "/dashboard"
      }
    />
  );
}
export default function App() {
  return (
    <AuthProvider>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/properties" element={<Properties />} />
        <Route path="/properties/:id" element={<PropertyDetails />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage register />} />
        <Route
          path="/dashboard"
          element={
            <Guard roles={["tenant"]}>
              <TenantDash />
            </Guard>
          }
        />
        <Route
          path="/owner"
          element={
            <Guard roles={["owner"]}>
              <OwnerDash />
            </Guard>
          }
        />
        <Route
          path="/owner/add"
          element={
            <Guard roles={["owner"]}>
              <PropertyForm />
            </Guard>
          }
        />
        <Route
          path="/owner/properties"
          element={
            <Guard roles={["owner"]}>
              <OwnerProperties />
            </Guard>
          }
        />
        <Route
          path="/owner/enquiries"
          element={
            <Guard roles={["owner"]}>
              <EnquiriesOwner />
            </Guard>
          }
        />
        <Route
          path="/owner/bookings"
          element={
            <Guard roles={["owner"]}>
              <OwnerBookings />
            </Guard>
          }
        />
        <Route
          path="/admin"
          element={
            <Guard roles={["admin"]}>
              <AdminDash />
            </Guard>
          }
        />
        <Route
          path="/admin/users"
          element={
            <Guard roles={["admin"]}>
              <AdminList type="users" />
            </Guard>
          }
        />
        <Route
          path="/admin/properties"
          element={
            <Guard roles={["admin"]}>
              <AdminList type="properties" />
            </Guard>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <Guard roles={["admin"]}>
              <AdminList type="bookings" />
            </Guard>
          }
        />
        <Route
          path="/wishlist"
          element={
            <Guard roles={["tenant"]}>
              <DataList type="wishlist" />
            </Guard>
          }
        />
        <Route
          path="/enquiries"
          element={
            <Guard roles={["tenant"]}>
              <DataList type="enquiries" />
            </Guard>
          }
        />
        <Route
          path="/bookings"
          element={
            <Guard roles={["tenant"]}>
              <DataList type="bookings" />
            </Guard>
          }
        />
        <Route
          path="/go"
          element={
            <Guard>
              <RedirectDash />
            </Guard>
          }
        />
      </Routes>
    </AuthProvider>
  );
}
