import { useState, useEffect } from "react";

const DEFAULT_PRODUCTS = [
  { key: "rice",       label: "Rice (Chawal)",           defaultPct: 60,  color: "#2d6a4f", icon: "🍚", optional: false },
  { key: "bran",       label: "Bran (Brand)",            defaultPct: 7,   color: "#f59e0b", icon: "🟤", optional: false },
  { key: "khudi",      label: "Khudi (Broken Rice)",     defaultPct: 8,   color: "#e76f51", icon: "🌾", optional: false },
  { key: "bhusa",      label: "Bhusa",                   defaultPct: 21,  color: "#84cc16", icon: "🟡", optional: false },
  { key: "nakku",      label: "Nakku Dana (Murgi Dana)", defaultPct: null, color: "#a78bfa", icon: "🐔", optional: true  },
  { key: "rejection",  label: "Rejection Rice (Laal & Peela)", defaultPct: 3, color: "#dc2626", icon: "❌", optional: false },
  { key: "waste",      label: "Waste Material",          defaultPct: 1,   color: "#6b7280", icon: "🗑️", optional: false },
];

const loadHistory = () => {
  try { const d = localStorage.getItem("mill_yield_history"); return d ? JSON.parse(d) : []; }
  catch { return []; }
};
const saveHistory = (h) => {
  try { localStorage.setItem("mill_yield_history", JSON.stringify(h)); } catch {}
};

export default function MillYieldCalculator() {
  const [dhaan, setDhaan] = useState("");
  const [unit, setUnit] = useState("kg");
  const [percentages, setPercentages] = useState(() => {
    const obj = {};
    DEFAULT_PRODUCTS.forEach(p => {
      obj[p.key] = p.optional ? "NA" : String(p.defaultPct);
    });
    return obj;
  });
  const [history, setHistory] = useState(loadHistory);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState("calculator");
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => { saveHistory(history); }, [history]);

  // Convert to KG
  const dhaanKg = () => {
    const val = parseFloat(dhaan) || 0;
    if (unit === "kg") return val;
    if (unit === "quintal") return val * 100;
    if (unit === "ton") return val * 1000;
    return val;
  };

  // Calculate quantity for each product
  const getQty = (key) => {
    const pct = percentages[key];
    if (!pct || pct === "NA" || pct === "") return null;
    const p = parseFloat(pct);
    if (isNaN(p)) return null;
    return ((p / 100) * dhaanKg()).toFixed(2);
  };

  // Total % check
  const totalPct = DEFAULT_PRODUCTS.reduce((sum, p) => {
    const val = percentages[p.key];
    if (!val || val === "NA" || val === "") return sum;
    return sum + (parseFloat(val) || 0);
  }, 0);

  const isOver100 = totalPct > 100;
  const isUnder100 = totalPct < 100 && totalPct > 0;

  const handlePctChange = (key, val) => {
    setPercentages(prev => ({ ...prev, [key]: val }));
    setSaved(false);
  };

  const resetToDefault = () => {
    const obj = {};
    DEFAULT_PRODUCTS.forEach(p => {
      obj[p.key] = p.optional ? "NA" : String(p.defaultPct);
    });
    setPercentages(obj);
    setSaved(false);
  };

  const saveRecord = () => {
    if (!dhaan || parseFloat(dhaan) <= 0) return;
    const record = {
      id: Date.now(),
      date: new Date().toLocaleDateString("en-IN"),
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      dhaan: parseFloat(dhaan),
      unit,
      dhaanKg: dhaanKg(),
      totalPct: totalPct.toFixed(1),
      products: DEFAULT_PRODUCTS.map(p => ({
        key: p.key,
        label: p.label,
        icon: p.icon,
        pct: percentages[p.key],
        qty: getQty(p.key),
      })),
    };
    setHistory(prev => [record, ...prev]);
    setSaved(true);
  };

  const deleteRecord = (id) => {
    setHistory(prev => prev.filter(r => r.id !== id));
    setDeleteConfirm(null);
  };

  const clearAll = () => {
    setHistory([]);
    setDeleteConfirm(null);
  };

  return (
    <div>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg,#1a3c2e,#2d6a4f)", borderRadius: 14, padding: "24px 28px", marginBottom: 24, color: "#fff" }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>⚙️ Mill Yield Calculator</h2>
        <p style={{ margin: "6px 0 0", color: "#a8d5b5", fontSize: 14 }}>Dhaan se kitna product nikla — har milling ka record rakhein</p>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "#fff", padding: 4, borderRadius: 10, boxShadow: "0 1px 8px rgba(0,0,0,0.06)", width: "fit-content" }}>
        {["calculator", "history"].map(t => (
          <button key={t} onClick={() => setActiveTab(t)} style={{ background: activeTab === t ? "#2d6a4f" : "transparent", color: activeTab === t ? "#fff" : "#666", border: "none", padding: "9px 24px", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: activeTab === t ? 700 : 400, textTransform: "capitalize", position: "relative" }}>
            {t === "history" ? `History ${history.length > 0 ? `(${history.length})` : ""}` : "Calculator"}
          </button>
        ))}
      </div>

      {/* ── CALCULATOR TAB ── */}
      {activeTab === "calculator" && (
        <div>
          {/* Dhaan Input */}
          <div style={{ background: "#fff", borderRadius: 14, padding: 24, marginBottom: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
            <h3 style={{ color: "#1a3c2e", margin: "0 0 16px", fontSize: 16 }}>Step 1 — Dhaan Quantity Dalein</h3>
            <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
              <input
                type="number"
                placeholder="Quantity dalein..."
                value={dhaan}
                onChange={e => { setDhaan(e.target.value); setSaved(false); }}
                style={{ padding: "12px 16px", borderRadius: 9, border: "2px solid #2d6a4f", fontSize: 18, fontWeight: 700, width: 200, outline: "none", color: "#1a3c2e" }}
              />
              <div style={{ display: "flex", gap: 6 }}>
                {["kg", "quintal", "ton"].map(u => (
                  <button key={u} onClick={() => setUnit(u)} style={{ background: unit === u ? "#2d6a4f" : "#f0f0f0", color: unit === u ? "#fff" : "#555", border: "none", padding: "10px 18px", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: unit === u ? 700 : 400, textTransform: "capitalize" }}>{u}</button>
                ))}
              </div>
              {dhaan && (
                <div style={{ background: "#e8f5ec", padding: "10px 16px", borderRadius: 8, color: "#2d6a4f", fontWeight: 700, fontSize: 15 }}>
                  = {dhaanKg().toLocaleString()} KG
                </div>
              )}
            </div>
          </div>

          {/* % Warning */}
          {(isOver100 || isUnder100) && (
            <div style={{ background: isOver100 ? "#fee2e2" : "#fef3c7", borderRadius: 10, padding: "12px 18px", marginBottom: 16, display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: isOver100 ? "#dc2626" : "#d97706", fontWeight: 600 }}>
              {isOver100 ? "⚠️ Total % 100 se zyada hai!" : "ℹ️ Total % 100 se kam hai."} &nbsp; Current Total: <strong>{totalPct.toFixed(1)}%</strong>
            </div>
          )}
          {totalPct.toFixed(1) === "100.0" && dhaanKg() > 0 && (
            <div style={{ background: "#d1fae5", borderRadius: 10, padding: "12px 18px", marginBottom: 16, fontSize: 14, color: "#059669", fontWeight: 600 }}>
              ✅ Total = 100% — Perfect!
            </div>
          )}

          {/* Products Table */}
          <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ color: "#1a3c2e", margin: 0, fontSize: 16 }}>Step 2 — Products ka % Dalein</h3>
              <button onClick={resetToDefault} style={{ background: "#f0f0f0", border: "none", color: "#555", padding: "8px 14px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>↺ Default Reset</button>
            </div>

            {/* Table Header */}
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 8, padding: "10px 14px", background: "#f0faf4", borderRadius: 8, marginBottom: 10, fontSize: 12, fontWeight: 700, color: "#2d6a4f" }}>
              <div>Product</div>
              <div style={{ textAlign: "center" }}>Default %</div>
              <div style={{ textAlign: "center" }}>Actual %</div>
              <div style={{ textAlign: "center" }}>Quantity (KG)</div>
            </div>

            {/* Rows */}
            {DEFAULT_PRODUCTS.map(p => {
              const qty = getQty(p.key);
              const isNA = percentages[p.key] === "NA" || percentages[p.key] === "";
              return (
                <div key={p.key} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 8, padding: "12px 14px", borderBottom: "1px solid #f0f0f0", alignItems: "center" }}>
                  {/* Product Name */}
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: p.color, flexShrink: 0 }}></div>
                    <span style={{ fontSize: 14, color: "#1a3c2e", fontWeight: 600 }}>{p.icon} {p.label}</span>
                    {p.optional && <span style={{ background: "#e0e7ff", color: "#4338ca", fontSize: 10, padding: "1px 7px", borderRadius: 10, fontWeight: 600 }}>Optional</span>}
                  </div>
                  {/* Default % */}
                  <div style={{ textAlign: "center", color: "#888", fontSize: 14 }}>
                    {p.optional ? "—" : `${p.defaultPct}%`}
                  </div>
                  {/* Actual % Input */}
                  <div style={{ textAlign: "center" }}>
                    <input
                      type="text"
                      value={percentages[p.key]}
                      onChange={e => handlePctChange(p.key, e.target.value)}
                      placeholder={p.optional ? "NA" : "0"}
                      style={{ width: 70, padding: "8px 10px", borderRadius: 7, border: `2px solid ${isNA ? "#e0e0e0" : p.color}`, fontSize: 14, fontWeight: 700, textAlign: "center", outline: "none", color: isNA ? "#aaa" : p.color, background: isNA ? "#f9f9f9" : "#fff" }}
                    />
                  </div>
                  {/* Quantity */}
                  <div style={{ textAlign: "center" }}>
                    {!dhaan || parseFloat(dhaan) <= 0 ? (
                      <span style={{ color: "#ccc", fontSize: 13 }}>—</span>
                    ) : isNA ? (
                      <span style={{ background: "#f0f0f0", color: "#aaa", padding: "6px 12px", borderRadius: 6, fontSize: 13, fontWeight: 600 }}>NA</span>
                    ) : (
                      <span style={{ background: `${p.color}18`, color: p.color, padding: "6px 14px", borderRadius: 6, fontSize: 14, fontWeight: 800 }}>{qty} kg</span>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Total Row */}
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 8, padding: "14px 14px", background: "#1a3c2e", borderRadius: 9, marginTop: 12, alignItems: "center" }}>
              <div style={{ color: "#fff", fontWeight: 800, fontSize: 15 }}>📊 TOTAL</div>
              <div style={{ textAlign: "center", color: "#a8d5b5", fontSize: 13 }}>100%</div>
              <div style={{ textAlign: "center" }}>
                <span style={{ background: isOver100 ? "#dc2626" : totalPct.toFixed(1) === "100.0" ? "#059669" : "#f59e0b", color: "#fff", padding: "6px 12px", borderRadius: 6, fontSize: 14, fontWeight: 800 }}>{totalPct.toFixed(1)}%</span>
              </div>
              <div style={{ textAlign: "center", color: "#f4a261", fontWeight: 800, fontSize: 15 }}>
                {dhaan && parseFloat(dhaan) > 0 ? `${dhaanKg().toLocaleString()} kg` : "—"}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button
              onClick={saveRecord}
              disabled={!dhaan || parseFloat(dhaan) <= 0 || isOver100}
              style={{ background: saved ? "#059669" : "linear-gradient(135deg,#2d6a4f,#40916c)", border: "none", color: "#fff", padding: "13px 28px", borderRadius: 9, fontSize: 15, fontWeight: 700, cursor: !dhaan || isOver100 ? "not-allowed" : "pointer", opacity: !dhaan || isOver100 ? 0.6 : 1 }}>
              {saved ? "✅ Record Saved!" : "💾 Save Record"}
            </button>
            <button onClick={() => { setDhaan(""); setSaved(false); resetToDefault(); }} style={{ background: "#f0f0f0", border: "none", color: "#555", padding: "13px 24px", borderRadius: 9, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
              🔄 New Calculation
            </button>
          </div>
        </div>
      )}

      {/* ── HISTORY TAB ── */}
      {activeTab === "history" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h3 style={{ color: "#1a3c2e", margin: 0 }}>Saved Records ({history.length})</h3>
            {history.length > 0 && (
              <button onClick={() => setDeleteConfirm("all")} style={{ background: "#fee2e2", border: "none", color: "#dc2626", padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>🗑️ Clear All</button>
            )}
          </div>

          {/* Confirm Delete */}
          {deleteConfirm && (
            <div style={{ background: "#fee2e2", borderRadius: 10, padding: "14px 18px", marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: "#dc2626", fontWeight: 600, fontSize: 14 }}>
                {deleteConfirm === "all" ? "Sab records delete karein?" : "Yeh record delete karein?"}
              </span>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => deleteConfirm === "all" ? clearAll() : deleteRecord(deleteConfirm)} style={{ background: "#dc2626", border: "none", color: "#fff", padding: "7px 16px", borderRadius: 7, cursor: "pointer", fontSize: 13, fontWeight: 700 }}>Haan, Delete</button>
                <button onClick={() => setDeleteConfirm(null)} style={{ background: "#fff", border: "none", color: "#555", padding: "7px 14px", borderRadius: 7, cursor: "pointer", fontSize: 13 }}>Cancel</button>
              </div>
            </div>
          )}

          {history.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#999" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
              <div style={{ fontSize: 16, fontWeight: 600 }}>Koi record nahi hai abhi</div>
              <div style={{ fontSize: 13, marginTop: 6 }}>Calculator se calculation karke save karein</div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {history.map(record => (
                <div key={record.id} style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.07)", borderLeft: "4px solid #2d6a4f" }}>
                  {/* Record Header */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
                    <div>
                      <div style={{ fontWeight: 800, color: "#1a3c2e", fontSize: 16 }}>
                        🌾 {record.dhaan} {record.unit} Dhaan
                        <span style={{ color: "#888", fontSize: 13, fontWeight: 400, marginLeft: 8 }}>= {record.dhaanKg.toLocaleString()} KG</span>
                      </div>
                      <div style={{ color: "#888", fontSize: 12, marginTop: 4 }}>📅 {record.date} · ⏰ {record.time}</div>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span style={{ background: record.totalPct === "100.0" ? "#d1fae5" : "#fef3c7", color: record.totalPct === "100.0" ? "#059669" : "#d97706", padding: "4px 12px", borderRadius: 6, fontSize: 13, fontWeight: 700 }}>
                        Total: {record.totalPct}%
                      </span>
                      <button onClick={() => setDeleteConfirm(record.id)} style={{ background: "#fee2e2", border: "none", color: "#dc2626", padding: "6px 10px", borderRadius: 7, cursor: "pointer", fontSize: 12 }}>🗑️</button>
                    </div>
                  </div>

                  {/* Products Grid */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10 }}>
                    {record.products.map(p => (
                      <div key={p.key} style={{ background: p.pct === "NA" || !p.qty ? "#f9f9f9" : "#f0faf4", borderRadius: 8, padding: "10px 14px", border: `1px solid ${p.pct === "NA" || !p.qty ? "#e8e8e8" : "#c8e6d0"}` }}>
                        <div style={{ fontSize: 12, color: "#888", marginBottom: 4 }}>{p.icon} {p.label}</div>
                        {p.pct === "NA" || !p.qty ? (
                          <div style={{ color: "#bbb", fontWeight: 600, fontSize: 13 }}>NA</div>
                        ) : (
                          <>
                            <div style={{ fontWeight: 800, color: "#1a3c2e", fontSize: 15 }}>{parseFloat(p.qty).toLocaleString()} kg</div>
                            <div style={{ color: "#2d6a4f", fontSize: 12, marginTop: 2 }}>{p.pct}%</div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
