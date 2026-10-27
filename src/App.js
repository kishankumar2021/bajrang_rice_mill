import { useState, useEffect } from "react";
import MillYieldCalculator from "./MillYieldCalculator";

// ─── DATA ───────────────────────────────────────────────────────────────────
const INITIAL_PRODUCTS = [
  { id: 1, name: "Champaran Basmati Rice", category: "basmati", price: 85, unit: "1 kg", stock: 500, description: "Long grain, aromatic basmati — sourced straight from East Champaran fields.", image: "🍚" },
  { id: 2, name: "Champaran Basmati Rice", category: "basmati", price: 380, unit: "5 kg", stock: 300, description: "Premium long grain basmati, double sortex cleaned.", image: "🍚" },
  { id: 3, name: "Champaran Basmati Rice", category: "basmati", price: 720, unit: "10 kg", stock: 200, description: "Family pack — fresh milled, hygienically packed.", image: "🍚" },
  { id: 4, name: "Sona Masoori Rice", category: "non-basmati", price: 55, unit: "1 kg", stock: 600, description: "Medium grain, lightweight & aromatic. Ideal for daily cooking.", image: "🌾" },
  { id: 5, name: "Sona Masoori Rice", category: "non-basmati", price: 260, unit: "5 kg", stock: 400, description: "Best value Sona Masoori — steam processed, sortex cleaned.", image: "🌾" },
  { id: 6, name: "PR-11 Parboiled Rice", category: "parboiled", price: 48, unit: "1 kg", stock: 800, description: "High nutrition parboiled rice. Rich in fiber & vitamins.", image: "🌿" },
  { id: 7, name: "PR-11 Parboiled Rice", category: "parboiled", price: 220, unit: "5 kg", stock: 500, description: "Family pack parboiled — cheema boiler steam processed.", image: "🌿" },
  { id: 8, name: "Mansoori Rice", category: "non-basmati", price: 42, unit: "1 kg", stock: 700, description: "Short grain, soft texture. Perfect for khichdi & daily meals.", image: "🌾" },
];

const INITIAL_REVIEWS = [
  { id: 1, name: "Rajesh Kumar", location: "Patna, Bihar", rating: 5, comment: "Bahut badhiya quality hai. Basmati ka aroma aur taste dono ekdum sahi. Zaroor order karunga dobara.", date: "2024-12-10", approved: true },
  { id: 2, name: "Sunita Devi", location: "Muzaffarpur", rating: 5, comment: "Champaran Rice ka Sona Masoori ghar ke liye perfect hai. Clean aur fresh mila.", date: "2024-12-05", approved: true },
  { id: 3, name: "Mohan Prasad", location: "Gorakhpur, UP", rating: 4, comment: "PR-11 parboiled bahut achha hai. Nutrition aur taste dono mein alag hai market se.", date: "2024-11-28", approved: true },
];

const INITIAL_ORDERS = [
  { id: "JB001", customer: "Amit Singh", phone: "9876543210", items: [{ name: "Champaran Basmati 5kg", qty: 2, price: 380 }], total: 760, status: "delivered", type: "retail", date: "2024-12-10" },
  { id: "JB002", customer: "Ram Traders", phone: "9765432109", items: [{ name: "Sona Masoori 5kg", qty: 20, price: 260 }], total: 5200, status: "processing", type: "wholesale", date: "2024-12-12" },
];

const WHOLESALE_ENQUIRIES = [
  { id: 1, name: "Sharma Traders", phone: "9812345678", email: "sharma@gmail.com", product: "Basmati Rice", quantity: "10 Quintal", message: "Monthly supply chahiye. Price list bhejein.", date: "2024-12-11", status: "pending" },
];

// ─── UTILS ──────────────────────────────────────────────────────────────────
const loadData = (key, fallback) => {
  try { const d = localStorage.getItem(key); return d ? JSON.parse(d) : fallback; } catch { return fallback; }
};
const saveData = (key, data) => { try { localStorage.setItem(key, JSON.stringify(data)); } catch {} };

const StarRating = ({ value, onChange }) => (
  <div className="flex gap-1">
    {[1,2,3,4,5].map(s => (
      <span key={s} onClick={() => onChange && onChange(s)} className={`text-2xl cursor-pointer ${s <= value ? "text-yellow-400" : "text-gray-300"}`}>★</span>
    ))}
  </div>
);

// ─── MAIN APP ───────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("home");
  const [products, setProducts] = useState(() => loadData("jb_products", INITIAL_PRODUCTS));
  const [reviews, setReviews] = useState(() => loadData("jb_reviews", INITIAL_REVIEWS));
  const [orders, setOrders] = useState(() => loadData("jb_orders", INITIAL_ORDERS));
  const [enquiries, setEnquiries] = useState(() => loadData("jb_enquiries", WHOLESALE_ENQUIRIES));
  const [cart, setCart] = useState([]);
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => { saveData("jb_products", products); }, [products]);
  useEffect(() => { saveData("jb_reviews", reviews); }, [reviews]);
  useEffect(() => { saveData("jb_orders", orders); }, [orders]);
  useEffect(() => { saveData("jb_enquiries", enquiries); }, [enquiries]);

  const addToCart = (product) => {
    setCart(prev => {
      const ex = prev.find(i => i.id === product.id);
      return ex ? prev.map(i => i.id === product.id ? {...i, qty: i.qty+1} : i) : [...prev, {...product, qty:1}];
    });
  };
  const removeFromCart = (id) => setCart(prev => prev.filter(i => i.id !== id));
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const nav = (p) => { setPage(p); setMobileMenu(false); window.scrollTo(0,0); };

  return (
    <div style={{fontFamily:"'Segoe UI',sans-serif", background:"#f9f7f4", minHeight:"100vh"}}>
      <Header nav={nav} page={page} cartCount={cartCount} mobileMenu={mobileMenu} setMobileMenu={setMobileMenu} />
      {page === "home" && <HomePage nav={nav} products={products} reviews={reviews.filter(r=>r.approved)} addToCart={addToCart} />}
      {page === "products" && <ProductsPage products={products} addToCart={addToCart} />}
      {page === "about" && <AboutPage />}
      {page === "wholesale" && <WholesalePage enquiries={enquiries} setEnquiries={setEnquiries} />}
      {page === "cart" && <CartPage cart={cart} removeFromCart={removeFromCart} cartTotal={cartTotal} setCart={setCart} orders={orders} setOrders={setOrders} />}
      {page === "reviews" && <ReviewsPage reviews={reviews.filter(r=>r.approved)} setReviews={setReviews} />}
      {page === "contact" && <ContactPage />}
      {page === "admin" && <AdminPage adminLoggedIn={adminLoggedIn} setAdminLoggedIn={setAdminLoggedIn} products={products} setProducts={setProducts} reviews={reviews} setReviews={setReviews} orders={orders} setOrders={setOrders} enquiries={enquiries} setEnquiries={setEnquiries} />}
      <Footer nav={nav} />
    </div>
  );
}

// ─── HEADER ─────────────────────────────────────────────────────────────────
function Header({ nav, page, cartCount, mobileMenu, setMobileMenu }) {
  const links = [
    {id:"home",label:"Home"},{id:"products",label:"Products"},{id:"about",label:"About Mill"},
    {id:"wholesale",label:"Wholesale"},{id:"reviews",label:"Reviews"},{id:"contact",label:"Contact"}
  ];
  return (
    <header style={{background:"linear-gradient(135deg,#1a3c2e 0%,#2d6a4f 100%)", position:"sticky", top:0, zIndex:100, boxShadow:"0 2px 20px rgba(0,0,0,0.3)"}}>
      <div style={{maxWidth:1200,margin:"0 auto",padding:"0 20px",display:"flex",alignItems:"center",justifyContent:"space-between",height:68}}>
        <div onClick={() => nav("home")} style={{cursor:"pointer",display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:44,height:44,background:"linear-gradient(135deg,#f4a261,#e76f51)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🌾</div>
          <div>
            <div style={{color:"#fff",fontWeight:800,fontSize:18,letterSpacing:0.5}}>JAY BAJRANG & SONS</div>
            <div style={{color:"#a8d5b5",fontSize:11,letterSpacing:1.5}}>HAR EK DANA DESH KA</div>
          </div>
        </div>
        <nav style={{display:"flex",gap:4,alignItems:"center"}} className="desktop-nav">
          {links.map(l => (
            <button key={l.id} onClick={() => nav(l.id)} style={{background: page===l.id?"rgba(255,255,255,0.15)":"transparent",border:"none",color: page===l.id?"#fff":"#c8e6d0",padding:"8px 14px",borderRadius:6,cursor:"pointer",fontSize:14,fontWeight:page===l.id?700:400,transition:"all 0.2s"}}>{l.label}</button>
          ))}
          <button onClick={() => nav("cart")} style={{background:"#f4a261",border:"none",color:"#fff",padding:"8px 16px",borderRadius:6,cursor:"pointer",fontSize:14,fontWeight:700,marginLeft:8,position:"relative"}}>
            🛒 Cart {cartCount > 0 && <span style={{background:"#e76f51",color:"#fff",borderRadius:"50%",padding:"1px 6px",fontSize:11,marginLeft:4}}>{cartCount}</span>}
          </button>
        </nav>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <button onClick={() => nav("cart")} style={{background:"#f4a261",border:"none",color:"#fff",padding:"8px 12px",borderRadius:6,cursor:"pointer",fontSize:14,display:"none"}} className="mobile-cart">
            🛒 {cartCount > 0 && <span style={{background:"#e76f51",borderRadius:"50%",padding:"1px 5px",fontSize:11}}>{cartCount}</span>}
          </button>
          <button onClick={() => setMobileMenu(!mobileMenu)} style={{background:"none",border:"none",color:"#fff",fontSize:24,cursor:"pointer",display:"none"}} className="hamburger">☰</button>
        </div>
      </div>
      {mobileMenu && (
        <div style={{background:"#1a3c2e",padding:"10px 20px 16px"}}>
          {links.map(l => (
            <button key={l.id} onClick={() => nav(l.id)} style={{display:"block",width:"100%",background:"none",border:"none",color:"#c8e6d0",padding:"10px 0",cursor:"pointer",fontSize:15,textAlign:"left",borderBottom:"1px solid rgba(255,255,255,0.1)"}}>{l.label}</button>
          ))}
        </div>
      )}
      <style>{`
        @media(max-width:768px){.desktop-nav{display:none!important}.hamburger{display:block!important}.mobile-cart{display:flex!important;align-items:center}}
      `}</style>
    </header>
  );
}

// ─── HOME PAGE ───────────────────────────────────────────────────────────────
function HomePage({ nav, products, reviews, addToCart }) {
  return (
    <div>
      {/* Hero */}
      <section style={{background:"linear-gradient(135deg,#1a3c2e 0%,#2d6a4f 60%,#40916c 100%)",padding:"80px 20px",textAlign:"center",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",inset:0,backgroundImage:"radial-gradient(circle at 20% 50%, rgba(244,162,97,0.1) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(168,213,181,0.08) 0%, transparent 50%)"}}></div>
        <div style={{maxWidth:800,margin:"0 auto",position:"relative"}}>
          <div style={{display:"inline-block",background:"rgba(244,162,97,0.2)",color:"#f4a261",padding:"6px 18px",borderRadius:20,fontSize:13,letterSpacing:2,marginBottom:20,border:"1px solid rgba(244,162,97,0.3)"}}>EAST CHAMPARAN, BIHAR</div>
          <h1 style={{color:"#fff",fontSize:"clamp(2rem,5vw,3.5rem)",fontWeight:900,margin:"0 0 16px",lineHeight:1.1}}>Seedhe Mill Se,<br/><span style={{color:"#f4a261"}}>Aapke Ghar Tak</span></h1>
          <p style={{color:"#a8d5b5",fontSize:18,marginBottom:36,lineHeight:1.7}}>Champaran Rice — double sortex cleaned, steam processed, hygienic packaging. Japan ki Satake technology se process kiya hua pure Bihar ka chawal.</p>
          <div style={{display:"flex",gap:16,justifyContent:"center",flexWrap:"wrap"}}>
            <button onClick={() => nav("products")} style={{background:"linear-gradient(135deg,#f4a261,#e76f51)",border:"none",color:"#fff",padding:"14px 32px",borderRadius:8,fontSize:16,fontWeight:700,cursor:"pointer",boxShadow:"0 4px 20px rgba(244,162,97,0.4)"}}>Shop Now 🛒</button>
            <button onClick={() => nav("wholesale")} style={{background:"rgba(255,255,255,0.1)",border:"2px solid rgba(255,255,255,0.3)",color:"#fff",padding:"14px 32px",borderRadius:8,fontSize:16,fontWeight:600,cursor:"pointer"}}>Wholesale Enquiry</button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{background:"#fff",padding:"40px 20px"}}>
        <div style={{maxWidth:1000,margin:"0 auto",display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:24}}>
          {[
            {icon:"🏭",val:"2008",label:"Est. Year"},
            {icon:"🌾",val:"4+",label:"Rice Varieties"},
            {icon:"⚙️",val:"Japan",label:"Satake Technology"},
            {icon:"🚚",val:"PAN India",label:"Delivery"},
          ].map(s => (
            <div key={s.label} style={{textAlign:"center",padding:"24px 16px",borderRadius:12,background:"linear-gradient(135deg,#f0faf4,#e8f5ec)"}}>
              <div style={{fontSize:36,marginBottom:8}}>{s.icon}</div>
              <div style={{fontSize:28,fontWeight:800,color:"#2d6a4f"}}>{s.val}</div>
              <div style={{color:"#666",fontSize:14,marginTop:4}}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section style={{padding:"60px 20px",background:"#f9f7f4"}}>
        <div style={{maxWidth:1200,margin:"0 auto"}}>
          <div style={{textAlign:"center",marginBottom:40}}>
            <div style={{color:"#f4a261",fontSize:13,letterSpacing:2,fontWeight:600,marginBottom:8}}>OUR PRODUCTS</div>
            <h2 style={{fontSize:32,fontWeight:800,color:"#1a3c2e",margin:0}}>Champaran Rice Collection</h2>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:24}}>
            {products.slice(0,4).map(p => <ProductCard key={p.id} product={p} addToCart={addToCart} />)}
          </div>
          <div style={{textAlign:"center",marginTop:32}}>
            <button onClick={() => nav("products")} style={{background:"#2d6a4f",border:"none",color:"#fff",padding:"12px 32px",borderRadius:8,fontSize:15,fontWeight:600,cursor:"pointer"}}>View All Products →</button>
          </div>
        </div>
      </section>

      {/* Why Us */}
      <section style={{background:"linear-gradient(135deg,#1a3c2e,#2d6a4f)",padding:"60px 20px"}}>
        <div style={{maxWidth:1000,margin:"0 auto",textAlign:"center"}}>
          <h2 style={{color:"#fff",fontSize:30,fontWeight:800,marginBottom:40}}>Kyun Choose Karein Champaran Rice?</h2>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:24}}>
            {[
              {icon:"🔬",title:"Double Sortex Cleaned",desc:"Har daana color sortex se guzra hua — koi impurity nahi"},
              {icon:"♨️",title:"Steam Parboiled",desc:"Cheema Boilers se steam process — nutrition fully preserved"},
              {icon:"🇯🇵",title:"Japan Technology",desc:"Satake machines — world's best rice processing technology"},
              {icon:"📦",title:"Hygienic Packaging",desc:"Directly mill se aapke ghar tak — factory fresh quality"},
            ].map(f => (
              <div key={f.title} style={{background:"rgba(255,255,255,0.08)",borderRadius:12,padding:24,border:"1px solid rgba(255,255,255,0.1)"}}>
                <div style={{fontSize:36,marginBottom:12}}>{f.icon}</div>
                <div style={{color:"#f4a261",fontWeight:700,fontSize:15,marginBottom:8}}>{f.title}</div>
                <div style={{color:"#a8d5b5",fontSize:13,lineHeight:1.6}}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section style={{padding:"60px 20px",background:"#fff"}}>
        <div style={{maxWidth:1000,margin:"0 auto"}}>
          <div style={{textAlign:"center",marginBottom:40}}>
            <h2 style={{fontSize:30,fontWeight:800,color:"#1a3c2e"}}>Customer Reviews</h2>
            <p style={{color:"#666"}}>Hamare customers kya kehte hain</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:20}}>
            {reviews.slice(0,3).map(r => <ReviewCard key={r.id} review={r} />)}
          </div>
          <div style={{textAlign:"center",marginTop:24}}>
            <button onClick={() => nav("reviews")} style={{background:"none",border:"2px solid #2d6a4f",color:"#2d6a4f",padding:"10px 28px",borderRadius:8,fontSize:14,fontWeight:600,cursor:"pointer"}}>All Reviews & Write One →</button>
          </div>
        </div>
      </section>

      {/* Wholesale Banner */}
      <section style={{background:"linear-gradient(135deg,#f4a261,#e76f51)",padding:"50px 20px",textAlign:"center"}}>
        <h2 style={{color:"#fff",fontSize:28,fontWeight:800,margin:"0 0 12px"}}>Wholesale Order Chahiye?</h2>
        <p style={{color:"rgba(255,255,255,0.9)",fontSize:16,margin:"0 0 24px"}}>Minimum 1 Quintal se start — best price guarantee. Dealers, hotels, restaurants welcome!</p>
        <button onClick={() => nav("wholesale")} style={{background:"#fff",border:"none",color:"#e76f51",padding:"14px 36px",borderRadius:8,fontSize:16,fontWeight:700,cursor:"pointer"}}>Get Wholesale Price →</button>
      </section>
    </div>
  );
}

// ─── PRODUCT CARD ────────────────────────────────────────────────────────────
function ProductCard({ product, addToCart }) {
  const [added, setAdded] = useState(false);
  const handleAdd = () => {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };
  return (
    <div style={{background:"#fff",borderRadius:14,overflow:"hidden",boxShadow:"0 2px 16px rgba(0,0,0,0.08)",transition:"transform 0.2s,box-shadow 0.2s",cursor:"default"}} onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-4px)";e.currentTarget.style.boxShadow="0 8px 30px rgba(0,0,0,0.13)"}} onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="0 2px 16px rgba(0,0,0,0.08)"}}>
      <div style={{background:"linear-gradient(135deg,#e8f5ec,#d1fae5)",height:140,display:"flex",alignItems:"center",justifyContent:"center",fontSize:64}}>
        {product.image}
      </div>
      <div style={{padding:18}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
          <div>
            <div style={{fontWeight:700,fontSize:15,color:"#1a3c2e"}}>{product.name}</div>
            <div style={{color:"#888",fontSize:12,marginTop:2}}>{product.unit}</div>
          </div>
          <div style={{background:"linear-gradient(135deg,#f4a261,#e76f51)",color:"#fff",padding:"4px 10px",borderRadius:6,fontSize:16,fontWeight:800}}>₹{product.price}</div>
        </div>
        <p style={{color:"#666",fontSize:13,lineHeight:1.5,margin:"8px 0 16px"}}>{product.description}</p>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{background:"#e8f5ec",color:"#2d6a4f",padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:600}}>In Stock: {product.stock}</span>
          <button onClick={handleAdd} style={{background: added?"#2d6a4f":"linear-gradient(135deg,#2d6a4f,#40916c)",border:"none",color:"#fff",padding:"8px 18px",borderRadius:7,fontSize:13,fontWeight:600,cursor:"pointer",transition:"all 0.3s"}}>
            {added ? "✓ Added!" : "+ Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── REVIEW CARD ─────────────────────────────────────────────────────────────
function ReviewCard({ review }) {
  return (
    <div style={{background:"#f9f7f4",borderRadius:12,padding:20,border:"1px solid #e8e8e8"}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
        <div style={{fontWeight:700,color:"#1a3c2e"}}>{review.name}</div>
        <div style={{color:"#888",fontSize:12}}>{review.date}</div>
      </div>
      <div style={{color:"#888",fontSize:12,marginBottom:8}}>📍 {review.location}</div>
      <div style={{display:"flex",gap:2,marginBottom:10}}>
        {[1,2,3,4,5].map(s => <span key={s} style={{color: s<=review.rating?"#f4a261":"#ddd"}}>★</span>)}
      </div>
      <p style={{color:"#555",fontSize:14,lineHeight:1.6,margin:0}}>{review.comment}</p>
    </div>
  );
}

// ─── PRODUCTS PAGE ───────────────────────────────────────────────────────────
function ProductsPage({ products, addToCart }) {
  const [filter, setFilter] = useState("all");
  const cats = ["all","basmati","non-basmati","parboiled"];
  const filtered = filter === "all" ? products : products.filter(p => p.category === filter);
  return (
    <div style={{maxWidth:1200,margin:"0 auto",padding:"40px 20px"}}>
      <h1 style={{fontSize:32,fontWeight:800,color:"#1a3c2e",marginBottom:8}}>Our Products</h1>
      <p style={{color:"#666",marginBottom:28}}>Seedhe mill se, freshly milled & packed</p>
      <div style={{display:"flex",gap:10,marginBottom:32,flexWrap:"wrap"}}>
        {cats.map(c => (
          <button key={c} onClick={() => setFilter(c)} style={{background: filter===c?"#2d6a4f":"#fff",color: filter===c?"#fff":"#555",border:"2px solid",borderColor: filter===c?"#2d6a4f":"#e0e0e0",padding:"8px 20px",borderRadius:8,cursor:"pointer",fontSize:14,fontWeight:filter===c?700:400,textTransform:"capitalize"}}>
            {c === "all" ? "All Products" : c.replace("-"," ")}
          </button>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:24}}>
        {filtered.map(p => <ProductCard key={p.id} product={p} addToCart={addToCart} />)}
      </div>
    </div>
  );
}

// ─── ABOUT PAGE ──────────────────────────────────────────────────────────────
function AboutPage() {
  const process = [
    {step:1,icon:"🌾",title:"Paddy Procurement",desc:"Fresh paddy directly from East Champaran farmers. Quality checked before acceptance."},
    {step:2,icon:"🧹",title:"Pre-Cleaning",desc:"Raw paddy passes through AgroMach cleaners — stones, dust & impurities removed."},
    {step:3,icon:"♨️",title:"Steam Parboiling",desc:"Cheema Boilers (India's leading brand) steam the paddy — nutrients locked inside."},
    {step:4,icon:"☀️",title:"Drying",desc:"Paddy dried to optimal moisture level using automated dryers."},
    {step:5,icon:"⚙️",title:"Milling",desc:"Indus Group milling machines husk the paddy — pure white rice extracted."},
    {step:6,icon:"🔬",title:"Sortex Cleaning",desc:"Japan's Satake color sortex removes broken, discolored grains — only best grains pass."},
    {step:7,icon:"📦",title:"Packaging",desc:"Hygienically packed as Champaran Rice — ready for delivery across India."},
  ];
  const team = [
    {name:"Shankar Prasad",role:"Founder & Director",desc:"From a small village in East Champaran, Shankar ji built Jay Bajrang from scratch. Started ice business in 1990, returned to village in 2008 with a vision to create employment through rice processing."},
    {name:"Pradeep Kumar",role:"Director",desc:"Young board member with MCom & International Business diploma. Expanding company to new markets with innovative strategies."},
    {name:"Mrs. Babita Devi",role:"Promoter",desc:"Pillar of the business since day one. Her determination and cost-efficient strategies have been key to the company's growth."},
  ];
  return (
    <div style={{maxWidth:1100,margin:"0 auto",padding:"40px 20px"}}>
      {/* Company Overview */}
      <section style={{background:"linear-gradient(135deg,#1a3c2e,#2d6a4f)",borderRadius:16,padding:"40px",marginBottom:40,color:"#fff"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:32,alignItems:"center"}}>
          <div>
            <div style={{color:"#f4a261",fontSize:12,letterSpacing:2,marginBottom:12}}>EST. 2008 · EAST CHAMPARAN</div>
            <h1 style={{fontSize:32,fontWeight:900,margin:"0 0 16px"}}>Jay Bajrang & Sons Pvt. Ltd.</h1>
            <p style={{color:"#a8d5b5",lineHeight:1.8,fontSize:15}}>A fully automated rice processing facility situated in East Champaran, Bihar. Equipped with best-in-class imported machinery — producing par-boiled & polished rice to the highest standards of quality and nutrition.</p>
            <div style={{marginTop:20,padding:16,background:"rgba(255,255,255,0.1)",borderRadius:10,fontSize:14,color:"#c8e6d0"}}>
              <strong style={{color:"#f4a261"}}>Brand:</strong> Champaran Rice<br/>
              <strong style={{color:"#f4a261"}}>Motto:</strong> "Quality, Quality and only Quality"
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            {[{v:"AgroMach",l:"Milling"},{v:"Indus Group",l:"Machines"},{v:"Cheema",l:"Boilers"},{v:"Satake",l:"Sortex (Japan)"}].map(t => (
              <div key={t.l} style={{background:"rgba(255,255,255,0.08)",borderRadius:10,padding:"16px 12px",textAlign:"center",border:"1px solid rgba(255,255,255,0.12)"}}>
                <div style={{color:"#f4a261",fontWeight:700,fontSize:14}}>{t.v}</div>
                <div style={{color:"#a8d5b5",fontSize:11,marginTop:4}}>{t.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mill Location */}
      <section style={{background:"#fff",borderRadius:14,padding:32,marginBottom:40,boxShadow:"0 2px 16px rgba(0,0,0,0.06)"}}>
        <h2 style={{color:"#1a3c2e",fontSize:22,marginBottom:20}}>🏭 Mill Location</h2>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:16}}>
          {[
            {label:"Mill Address",val:"Q369+3MG, Nimoia East, Bihar 845315"},
            {label:"Office Address",val:"Shekhauna Bazar Road, P.O. Bagaha, Dist. East Champaran"},
            {label:"Coordinates",val:"26.760144°N, 85.069084°E"},
            {label:"State",val:"Bihar, India"},
          ].map(i => (
            <div key={i.label} style={{background:"#f0faf4",padding:16,borderRadius:10}}>
              <div style={{color:"#888",fontSize:11,fontWeight:600,marginBottom:4,textTransform:"uppercase"}}>{i.label}</div>
              <div style={{color:"#1a3c2e",fontSize:14,fontWeight:600}}>{i.val}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Milling Process */}
      <section style={{marginBottom:40}}>
        <h2 style={{fontSize:26,fontWeight:800,color:"#1a3c2e",marginBottom:28,textAlign:"center"}}>Our Milling Process</h2>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
          {process.map(p => (
            <div key={p.step} style={{background:"#fff",borderRadius:12,padding:20,boxShadow:"0 2px 12px rgba(0,0,0,0.06)",borderLeft:"4px solid #2d6a4f",display:"flex",gap:16,alignItems:"flex-start"}}>
              <div style={{background:"#e8f5ec",borderRadius:8,width:48,height:48,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,flexShrink:0}}>{p.icon}</div>
              <div>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                  <span style={{background:"#2d6a4f",color:"#fff",borderRadius:4,padding:"1px 7px",fontSize:11,fontWeight:700}}>Step {p.step}</span>
                  <span style={{fontWeight:700,color:"#1a3c2e",fontSize:14}}>{p.title}</span>
                </div>
                <p style={{color:"#666",fontSize:13,lineHeight:1.5,margin:0}}>{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section>
        <h2 style={{fontSize:26,fontWeight:800,color:"#1a3c2e",marginBottom:28,textAlign:"center"}}>Our Promoters</h2>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:24}}>
          {team.map(m => (
            <div key={m.name} style={{background:"#fff",borderRadius:14,padding:24,boxShadow:"0 2px 16px rgba(0,0,0,0.07)"}}>
              <div style={{width:60,height:60,background:"linear-gradient(135deg,#2d6a4f,#40916c)",borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,marginBottom:16}}>👤</div>
              <div style={{fontWeight:800,fontSize:17,color:"#1a3c2e"}}>{m.name}</div>
              <div style={{color:"#f4a261",fontWeight:600,fontSize:13,marginBottom:12}}>{m.role}</div>
              <p style={{color:"#666",fontSize:13,lineHeight:1.7,margin:0}}>{m.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ─── WHOLESALE PAGE ───────────────────────────────────────────────────────────
function WholesalePage({ enquiries, setEnquiries }) {
  const [form, setForm] = useState({name:"",phone:"",email:"",product:"Basmati Rice",quantity:"",message:""});
  const [sent, setSent] = useState(false);
  const submit = () => {
    if(!form.name||!form.phone) return;
    const newE = {...form, id: Date.now(), date: new Date().toISOString().split("T")[0], status:"pending"};
    setEnquiries(prev => [...prev, newE]);
    setSent(true);
    setForm({name:"",phone:"",email:"",product:"Basmati Rice",quantity:"",message:""});
  };
  return (
    <div style={{maxWidth:1000,margin:"0 auto",padding:"40px 20px"}}>
      <div style={{background:"linear-gradient(135deg,#1a3c2e,#2d6a4f)",borderRadius:16,padding:"36px",marginBottom:40,color:"#fff",textAlign:"center"}}>
        <h1 style={{fontSize:32,fontWeight:900,margin:"0 0 12px"}}>Wholesale Orders</h1>
        <p style={{color:"#a8d5b5",fontSize:16}}>Dealers, restaurants, hotels, distributors — best factory price guaranteed</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:32}}>
        {/* Benefits */}
        <div>
          <h2 style={{fontSize:20,fontWeight:700,color:"#1a3c2e",marginBottom:20}}>Wholesale Benefits</h2>
          {[
            {icon:"💰",title:"Best Factory Price",desc:"Seedhe mill se purchase — no middleman margin"},
            {icon:"📦",title:"Min. Order: 1 Quintal",desc:"100kg se start karein, bulk mein aur discount"},
            {icon:"🚚",title:"Pan India Delivery",desc:"Bihar se poore India mein delivery available"},
            {icon:"📋",title:"GST Invoice",desc:"Proper GST invoice with every order"},
            {icon:"🤝",title:"Long Term Tie-up",desc:"Monthly supply contract available"},
            {icon:"🔄",title:"Custom Packaging",desc:"Aapke brand name pe packaging bhi available"},
          ].map(b => (
            <div key={b.title} style={{display:"flex",gap:12,marginBottom:16,background:"#fff",padding:14,borderRadius:10,boxShadow:"0 1px 8px rgba(0,0,0,0.06)"}}>
              <span style={{fontSize:24}}>{b.icon}</span>
              <div>
                <div style={{fontWeight:700,color:"#1a3c2e",fontSize:14}}>{b.title}</div>
                <div style={{color:"#666",fontSize:13}}>{b.desc}</div>
              </div>
            </div>
          ))}
        </div>
        {/* Enquiry Form */}
        <div style={{background:"#fff",borderRadius:14,padding:28,boxShadow:"0 2px 16px rgba(0,0,0,0.08)"}}>
          <h2 style={{fontSize:20,fontWeight:700,color:"#1a3c2e",marginBottom:20}}>Send Enquiry</h2>
          {sent ? (
            <div style={{background:"#e8f5ec",borderRadius:10,padding:24,textAlign:"center"}}>
              <div style={{fontSize:40,marginBottom:12}}>✅</div>
              <div style={{fontWeight:700,color:"#2d6a4f",fontSize:18}}>Enquiry Bhej Di Gayi!</div>
              <p style={{color:"#555",marginTop:8}}>Hum 24 ghante mein contact karenge. WhatsApp: <strong>+91-8789986895</strong></p>
              <button onClick={() => setSent(false)} style={{marginTop:16,background:"#2d6a4f",border:"none",color:"#fff",padding:"10px 24px",borderRadius:8,cursor:"pointer",fontWeight:600}}>Nayi Enquiry</button>
            </div>
          ) : (
            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              {[
                {label:"Aapka Naam *",key:"name",type:"text",placeholder:"Poora naam likhein"},
                {label:"Phone / WhatsApp *",key:"phone",type:"tel",placeholder:"+91-XXXXXXXXXX"},
                {label:"Email",key:"email",type:"email",placeholder:"email@example.com"},
                {label:"Quantity (kg/quintal)",key:"quantity",type:"text",placeholder:"e.g. 5 quintal"},
              ].map(f => (
                <div key={f.key}>
                  <label style={{display:"block",color:"#555",fontSize:13,fontWeight:600,marginBottom:5}}>{f.label}</label>
                  <input type={f.type} placeholder={f.placeholder} value={form[f.key]} onChange={e=>setForm(prev=>({...prev,[f.key]:e.target.value}))} style={{width:"100%",padding:"10px 12px",borderRadius:8,border:"2px solid #e0e0e0",fontSize:14,outline:"none",boxSizing:"border-box"}} />
                </div>
              ))}
              <div>
                <label style={{display:"block",color:"#555",fontSize:13,fontWeight:600,marginBottom:5}}>Product</label>
                <select value={form.product} onChange={e=>setForm(prev=>({...prev,product:e.target.value}))} style={{width:"100%",padding:"10px 12px",borderRadius:8,border:"2px solid #e0e0e0",fontSize:14,outline:"none"}}>
                  {["Basmati Rice","Sona Masoori","PR-11 Parboiled","Mansoori Rice","Mixed Order"].map(o => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label style={{display:"block",color:"#555",fontSize:13,fontWeight:600,marginBottom:5}}>Message</label>
                <textarea placeholder="Koi khas requirement ho toh batayein..." value={form.message} onChange={e=>setForm(prev=>({...prev,message:e.target.value}))} rows={3} style={{width:"100%",padding:"10px 12px",borderRadius:8,border:"2px solid #e0e0e0",fontSize:14,resize:"vertical",outline:"none",boxSizing:"border-box"}} />
              </div>
              <button onClick={submit} style={{background:"linear-gradient(135deg,#2d6a4f,#40916c)",border:"none",color:"#fff",padding:"13px",borderRadius:9,fontSize:15,fontWeight:700,cursor:"pointer",marginTop:4}}>Send Enquiry 📩</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── CART PAGE ───────────────────────────────────────────────────────────────
function CartPage({ cart, removeFromCart, cartTotal, setCart, orders, setOrders }) {
  const [step, setStep] = useState("cart"); // cart | details | payment | success
  const [form, setForm] = useState({name:"",phone:"",address:"",pincode:""});
  const [orderId, setOrderId] = useState("");

  const placeOrder = () => {
    const oid = "JB" + Date.now().toString().slice(-4);
    setOrderId(oid);
    const newOrder = {
      id: oid, customer: form.name, phone: form.phone, address: form.address,
      items: cart.map(i=>({name:`${i.name} ${i.unit}`,qty:i.qty,price:i.price})),
      total: cartTotal, status:"pending", type:"retail", date: new Date().toISOString().split("T")[0]
    };
    setOrders(prev => [...prev, newOrder]);
    setCart([]);
    setStep("success");
  };

  if (step === "success") return (
    <div style={{maxWidth:600,margin:"80px auto",padding:"0 20px",textAlign:"center"}}>
      <div style={{background:"#fff",borderRadius:16,padding:40,boxShadow:"0 4px 24px rgba(0,0,0,0.1)"}}>
        <div style={{fontSize:64,marginBottom:16}}>🎉</div>
        <h2 style={{color:"#2d6a4f",fontSize:26,fontWeight:800}}>Order Placed!</h2>
        <p style={{color:"#666",marginBottom:8}}>Order ID: <strong style={{color:"#1a3c2e"}}>{orderId}</strong></p>
        <p style={{color:"#555",lineHeight:1.7}}>Hum aapko <strong>{form.phone}</strong> par call karke confirm karenge.<br/>UPI payment details WhatsApp par bhejenge.</p>
        <div style={{background:"#f0faf4",borderRadius:10,padding:16,marginTop:20,fontSize:14,color:"#2d6a4f"}}>
          WhatsApp: <strong>+91-8789986895</strong><br/>UPI: <strong>jaybajrangandsons@upi</strong>
        </div>
      </div>
    </div>
  );

  if (cart.length === 0 && step !== "success") return (
    <div style={{maxWidth:500,margin:"80px auto",padding:"0 20px",textAlign:"center"}}>
      <div style={{fontSize:64,marginBottom:16}}>🛒</div>
      <h2 style={{color:"#1a3c2e"}}>Cart Khaali Hai</h2>
      <p style={{color:"#666"}}>Koi product add nahi kiya abhi tak.</p>
    </div>
  );

  return (
    <div style={{maxWidth:900,margin:"0 auto",padding:"40px 20px"}}>
      <h1 style={{fontSize:28,fontWeight:800,color:"#1a3c2e",marginBottom:28}}>
        {step==="cart"?"Your Cart 🛒":step==="details"?"Delivery Details 📍":"Payment 💳"}
      </h1>
      {/* Progress */}
      <div style={{display:"flex",gap:0,marginBottom:32,background:"#fff",borderRadius:10,overflow:"hidden",border:"1px solid #e0e0e0"}}>
        {["cart","details","payment"].map((s,i) => (
          <div key={s} style={{flex:1,padding:"12px 8px",textAlign:"center",background:step===s?"#2d6a4f":"#fff",color:step===s?"#fff":"#999",fontSize:13,fontWeight:step===s?700:400}}>
            {i+1}. {s.charAt(0).toUpperCase()+s.slice(1)}
          </div>
        ))}
      </div>

      {step === "cart" && (
        <div style={{display:"grid",gridTemplateColumns:"1fr 320px",gap:24}}>
          <div>
            {cart.map(item => (
              <div key={item.id} style={{background:"#fff",borderRadius:12,padding:18,marginBottom:12,display:"flex",gap:16,alignItems:"center",boxShadow:"0 1px 8px rgba(0,0,0,0.06)"}}>
                <div style={{fontSize:36}}>{item.image}</div>
                <div style={{flex:1}}>
                  <div style={{fontWeight:700,color:"#1a3c2e"}}>{item.name}</div>
                  <div style={{color:"#888",fontSize:13}}>{item.unit} × {item.qty}</div>
                </div>
                <div style={{fontWeight:800,color:"#2d6a4f",fontSize:16}}>₹{item.price * item.qty}</div>
                <button onClick={() => removeFromCart(item.id)} style={{background:"#fee2e2",border:"none",color:"#dc2626",borderRadius:6,padding:"5px 10px",cursor:"pointer",fontSize:16}}>✕</button>
              </div>
            ))}
          </div>
          <div style={{background:"#fff",borderRadius:14,padding:24,boxShadow:"0 2px 16px rgba(0,0,0,0.08)",height:"fit-content"}}>
            <h3 style={{margin:"0 0 16px",color:"#1a3c2e"}}>Order Summary</h3>
            <div style={{borderTop:"1px solid #eee",paddingTop:12,marginBottom:16}}>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:18,fontWeight:800,color:"#1a3c2e"}}><span>Total</span><span>₹{cartTotal}</span></div>
              <div style={{color:"#888",fontSize:12,marginTop:4}}>+ Delivery charges applicable</div>
            </div>
            <button onClick={() => setStep("details")} style={{width:"100%",background:"linear-gradient(135deg,#2d6a4f,#40916c)",border:"none",color:"#fff",padding:"13px",borderRadius:9,fontSize:15,fontWeight:700,cursor:"pointer"}}>Proceed to Checkout →</button>
          </div>
        </div>
      )}

      {step === "details" && (
        <div style={{maxWidth:520,background:"#fff",borderRadius:14,padding:28,boxShadow:"0 2px 16px rgba(0,0,0,0.08)"}}>
          {[
            {label:"Aapka Naam *",key:"name",type:"text",placeholder:"Poora naam"},
            {label:"Phone / WhatsApp *",key:"phone",type:"tel",placeholder:"+91-XXXXXXXXXX"},
            {label:"Delivery Address *",key:"address",type:"text",placeholder:"Ghar ka address"},
            {label:"PIN Code",key:"pincode",type:"text",placeholder:"6 digit PIN"},
          ].map(f => (
            <div key={f.key} style={{marginBottom:16}}>
              <label style={{display:"block",color:"#555",fontSize:13,fontWeight:600,marginBottom:5}}>{f.label}</label>
              <input type={f.type} placeholder={f.placeholder} value={form[f.key]} onChange={e=>setForm(prev=>({...prev,[f.key]:e.target.value}))} style={{width:"100%",padding:"11px 14px",borderRadius:8,border:"2px solid #e0e0e0",fontSize:14,outline:"none",boxSizing:"border-box"}} />
            </div>
          ))}
          <div style={{display:"flex",gap:12,marginTop:8}}>
            <button onClick={()=>setStep("cart")} style={{flex:1,background:"#f0f0f0",border:"none",color:"#555",padding:"12px",borderRadius:9,fontSize:14,cursor:"pointer",fontWeight:600}}>← Back</button>
            <button onClick={()=>form.name&&form.phone&&form.address?setStep("payment"):null} style={{flex:2,background:"linear-gradient(135deg,#2d6a4f,#40916c)",border:"none",color:"#fff",padding:"12px",borderRadius:9,fontSize:14,fontWeight:700,cursor:"pointer"}}>Continue to Payment →</button>
          </div>
        </div>
      )}

      {step === "payment" && (
        <div style={{maxWidth:520,background:"#fff",borderRadius:14,padding:28,boxShadow:"0 2px 16px rgba(0,0,0,0.08)"}}>
          <h3 style={{color:"#1a3c2e",marginBottom:20}}>UPI Payment</h3>
          <div style={{background:"#f0faf4",borderRadius:12,padding:24,textAlign:"center",marginBottom:20}}>
            <div style={{fontSize:80,marginBottom:8}}>📱</div>
            <div style={{fontWeight:700,color:"#1a3c2e",fontSize:18}}>UPI ID</div>
            <div style={{background:"#fff",padding:"10px 20px",borderRadius:8,display:"inline-block",fontWeight:800,color:"#2d6a4f",fontSize:16,margin:"8px 0",border:"2px dashed #2d6a4f"}}>jaybajrangandsons@upi</div>
            <p style={{color:"#555",fontSize:13,margin:"8px 0 0"}}>GPay / PhonePe / Paytm se pay karein</p>
          </div>
          <div style={{background:"#fff3e0",borderRadius:10,padding:14,marginBottom:20,fontSize:13,color:"#e65100"}}>
            ⚠️ Payment ke baad screenshot WhatsApp karein:<br/><strong>+91-8789986895</strong>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",fontWeight:800,fontSize:18,color:"#1a3c2e",marginBottom:20,background:"#f9f7f4",padding:14,borderRadius:10}}>
            <span>Total Amount</span><span>₹{cartTotal}</span>
          </div>
          <div style={{display:"flex",gap:12}}>
            <button onClick={()=>setStep("details")} style={{flex:1,background:"#f0f0f0",border:"none",color:"#555",padding:"12px",borderRadius:9,fontSize:14,cursor:"pointer",fontWeight:600}}>← Back</button>
            <button onClick={placeOrder} style={{flex:2,background:"linear-gradient(135deg,#f4a261,#e76f51)",border:"none",color:"#fff",padding:"12px",borderRadius:9,fontSize:15,fontWeight:700,cursor:"pointer"}}>Maine Pay Kar Diya ✓</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── REVIEWS PAGE ────────────────────────────────────────────────────────────
function ReviewsPage({ reviews, setReviews }) {
  const [form, setForm] = useState({name:"",location:"",rating:5,comment:""});
  const [sent, setSent] = useState(false);
  const submit = () => {
    if(!form.name||!form.comment) return;
    const newR = {...form, id: Date.now(), date: new Date().toISOString().split("T")[0], approved: false};
    setReviews(prev => [...prev, newR]);
    setSent(true);
    setForm({name:"",location:"",rating:5,comment:""});
  };
  const avg = reviews.length ? (reviews.reduce((s,r)=>s+r.rating,0)/reviews.length).toFixed(1) : 0;
  return (
    <div style={{maxWidth:1000,margin:"0 auto",padding:"40px 20px"}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 360px",gap:32}}>
        {/* Reviews list */}
        <div>
          <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:28}}>
            <div style={{background:"linear-gradient(135deg,#2d6a4f,#40916c)",borderRadius:12,padding:"16px 24px",color:"#fff",textAlign:"center"}}>
              <div style={{fontSize:36,fontWeight:900}}>{avg}</div>
              <div style={{color:"#a8d5b5",fontSize:12}}>Average Rating</div>
              <div style={{fontSize:18,marginTop:4}}>{"★".repeat(Math.round(avg))}</div>
            </div>
            <div>
              <h1 style={{fontSize:26,fontWeight:800,color:"#1a3c2e",margin:0}}>{reviews.length} Customer Reviews</h1>
              <p style={{color:"#666",marginTop:4}}>Verified buyers ki authentic feedback</p>
            </div>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:16}}>
            {reviews.map(r => <ReviewCard key={r.id} review={r} />)}
          </div>
        </div>
        {/* Write review */}
        <div style={{background:"#fff",borderRadius:14,padding:24,boxShadow:"0 2px 16px rgba(0,0,0,0.08)",height:"fit-content"}}>
          <h2 style={{fontSize:20,fontWeight:700,color:"#1a3c2e",marginBottom:20}}>Review Likhein</h2>
          {sent ? (
            <div style={{textAlign:"center",padding:20}}>
              <div style={{fontSize:40,marginBottom:12}}>🙏</div>
              <div style={{fontWeight:700,color:"#2d6a4f"}}>Review Submit Ho Gayi!</div>
              <p style={{color:"#666",fontSize:13}}>Admin approval ke baad publish hogi.</p>
              <button onClick={()=>setSent(false)} style={{marginTop:12,background:"#2d6a4f",border:"none",color:"#fff",padding:"9px 20px",borderRadius:7,cursor:"pointer",fontWeight:600,fontSize:13}}>Aur Likhein</button>
            </div>
          ) : (
            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              <div>
                <label style={{display:"block",color:"#555",fontSize:13,fontWeight:600,marginBottom:5}}>Aapka Naam *</label>
                <input type="text" placeholder="Naam likhein" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} style={{width:"100%",padding:"10px 12px",borderRadius:8,border:"2px solid #e0e0e0",fontSize:14,outline:"none",boxSizing:"border-box"}} />
              </div>
              <div>
                <label style={{display:"block",color:"#555",fontSize:13,fontWeight:600,marginBottom:5}}>City / Location</label>
                <input type="text" placeholder="e.g. Patna, Bihar" value={form.location} onChange={e=>setForm(p=>({...p,location:e.target.value}))} style={{width:"100%",padding:"10px 12px",borderRadius:8,border:"2px solid #e0e0e0",fontSize:14,outline:"none",boxSizing:"border-box"}} />
              </div>
              <div>
                <label style={{display:"block",color:"#555",fontSize:13,fontWeight:600,marginBottom:5}}>Rating</label>
                <StarRating value={form.rating} onChange={r=>setForm(p=>({...p,rating:r}))} />
              </div>
              <div>
                <label style={{display:"block",color:"#555",fontSize:13,fontWeight:600,marginBottom:5}}>Review *</label>
                <textarea placeholder="Apna experience share karein..." value={form.comment} onChange={e=>setForm(p=>({...p,comment:e.target.value}))} rows={4} style={{width:"100%",padding:"10px 12px",borderRadius:8,border:"2px solid #e0e0e0",fontSize:14,resize:"vertical",outline:"none",boxSizing:"border-box"}} />
              </div>
              <button onClick={submit} style={{background:"linear-gradient(135deg,#2d6a4f,#40916c)",border:"none",color:"#fff",padding:"12px",borderRadius:9,fontSize:14,fontWeight:700,cursor:"pointer"}}>Submit Review 🌟</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── CONTACT PAGE ────────────────────────────────────────────────────────────
function ContactPage() {
  return (
    <div style={{maxWidth:900,margin:"0 auto",padding:"40px 20px"}}>
      <h1 style={{fontSize:30,fontWeight:800,color:"#1a3c2e",marginBottom:28}}>Contact Us</h1>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:32}}>
        <div>
          {[
            {icon:"📞",title:"Phone",lines:["+91-8789986895","+91-9430886117","+91-9835973998"]},
            {icon:"📧",title:"Email",lines:["jaybajrangandsons065@gmail.com"]},
            {icon:"📍",title:"Office Address",lines:["Shekhauna Bazar Road,","Vill- Shekhauna, P.O.- Bagaha,","P.S.- Ghorasahan,","Dist.- East Champaran, Bihar - 845315"]},
            {icon:"🏭",title:"Mill Location",lines:["Q369+3MG, Nimoia East,","Bihar 845315, India"]},
          ].map(c => (
            <div key={c.title} style={{background:"#fff",borderRadius:12,padding:20,marginBottom:16,display:"flex",gap:14,boxShadow:"0 1px 8px rgba(0,0,0,0.06)"}}>
              <div style={{fontSize:28}}>{c.icon}</div>
              <div>
                <div style={{fontWeight:700,color:"#1a3c2e",marginBottom:4}}>{c.title}</div>
                {c.lines.map(l => <div key={l} style={{color:"#555",fontSize:14}}>{l}</div>)}
              </div>
            </div>
          ))}
        </div>
        <div style={{background:"#fff",borderRadius:14,padding:24,boxShadow:"0 2px 16px rgba(0,0,0,0.08)"}}>
          <h3 style={{color:"#1a3c2e",marginBottom:20}}>Quick WhatsApp Order</h3>
          <div style={{background:"#e8f5ec",borderRadius:12,padding:24,textAlign:"center",marginBottom:20}}>
            <div style={{fontSize:48,marginBottom:8}}>💬</div>
            <div style={{fontWeight:700,color:"#1a3c2e",fontSize:16}}>WhatsApp pe Message Karein</div>
            <div style={{color:"#2d6a4f",fontWeight:800,fontSize:20,marginTop:8}}>+91-8789986895</div>
          </div>
          <div style={{background:"#f0faf4",borderRadius:10,padding:16,fontSize:14,color:"#2d6a4f",lineHeight:1.8}}>
            <strong>Office Hours:</strong><br/>
            Mon - Sat: 9:00 AM - 6:00 PM<br/>
            Sunday: 10:00 AM - 2:00 PM
          </div>
          <a href="https://maps.google.com/?q=26.760144,85.069084" target="_blank" rel="noreferrer" style={{display:"block",marginTop:16,background:"linear-gradient(135deg,#2d6a4f,#40916c)",color:"#fff",textAlign:"center",padding:"12px",borderRadius:9,fontWeight:700,textDecoration:"none",fontSize:14}}>
            📍 Google Maps Par Dekhen
          </a>
        </div>
      </div>
    </div>
  );
}

// ─── ADMIN PANEL ─────────────────────────────────────────────────────────────
function AdminPage({ adminLoggedIn, setAdminLoggedIn, products, setProducts, reviews, setReviews, orders, setOrders, enquiries, setEnquiries }) {
  const [pw, setPw] = useState("");
  const [tab, setTab] = useState("dashboard");
  const [pwErr, setPwErr] = useState(false);

  if (!adminLoggedIn) return (
    <div style={{maxWidth:400,margin:"80px auto",padding:"0 20px"}}>
      <div style={{background:"#fff",borderRadius:16,padding:36,boxShadow:"0 4px 24px rgba(0,0,0,0.1)",textAlign:"center"}}>
        <div style={{fontSize:48,marginBottom:16}}>🔐</div>
        <h2 style={{color:"#1a3c2e",marginBottom:24}}>Admin Login</h2>
        <input type="password" placeholder="Password daalen" value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==="Enter"&&(pw==="admin123"?setAdminLoggedIn(true):setPwErr(true))} style={{width:"100%",padding:"12px 14px",borderRadius:8,border:`2px solid ${pwErr?"#dc2626":"#e0e0e0"}`,fontSize:15,outline:"none",marginBottom:8,boxSizing:"border-box"}} />
        {pwErr && <div style={{color:"#dc2626",fontSize:13,marginBottom:8}}>Wrong password!</div>}
        <p style={{color:"#999",fontSize:12,marginBottom:16}}>Default password: <strong>admin123</strong></p>
        <button onClick={()=>pw==="admin123"?setAdminLoggedIn(true):setPwErr(true)} style={{width:"100%",background:"linear-gradient(135deg,#2d6a4f,#40916c)",border:"none",color:"#fff",padding:"13px",borderRadius:9,fontSize:15,fontWeight:700,cursor:"pointer"}}>Login</button>
      </div>
    </div>
  );

  const pendingOrders = orders.filter(o=>o.status==="pending").length;
  const pendingReviews = reviews.filter(r=>!r.approved).length;
  const pendingEnq = enquiries.filter(e=>e.status==="pending").length;
  const totalRevenue = orders.reduce((s,o)=>s+o.total,0);

  const tabs = ["dashboard","orders","products","reviews","wholesale","calculator","settings"];

  return (
    <div style={{maxWidth:1200,margin:"0 auto",padding:"32px 20px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
        <div>
          <h1 style={{fontSize:26,fontWeight:800,color:"#1a3c2e",margin:0}}>Admin Panel</h1>
          <div style={{color:"#888",fontSize:13}}>Jay Bajrang & Sons Pvt. Ltd.</div>
        </div>
        <button onClick={()=>setAdminLoggedIn(false)} style={{background:"#fee2e2",border:"none",color:"#dc2626",padding:"8px 16px",borderRadius:8,cursor:"pointer",fontWeight:600,fontSize:13}}>Logout</button>
      </div>

      {/* Tabs */}
      <div style={{display:"flex",gap:4,marginBottom:28,background:"#fff",padding:4,borderRadius:10,boxShadow:"0 1px 8px rgba(0,0,0,0.06)",flexWrap:"wrap"}}>
        {tabs.map(t => (
          <button key={t} onClick={()=>setTab(t)} style={{background:tab===t?"#2d6a4f":"transparent",color:tab===t?"#fff":"#666",border:"none",padding:"9px 16px",borderRadius:8,cursor:"pointer",fontSize:13,fontWeight:tab===t?700:400,textTransform:"capitalize",position:"relative"}}>
            {t}
            {t==="orders"&&pendingOrders>0&&<span style={{background:"#e76f51",color:"#fff",borderRadius:"50%",padding:"1px 5px",fontSize:10,marginLeft:4}}>{pendingOrders}</span>}
            {t==="reviews"&&pendingReviews>0&&<span style={{background:"#e76f51",color:"#fff",borderRadius:"50%",padding:"1px 5px",fontSize:10,marginLeft:4}}>{pendingReviews}</span>}
            {t==="wholesale"&&pendingEnq>0&&<span style={{background:"#e76f51",color:"#fff",borderRadius:"50%",padding:"1px 5px",fontSize:10,marginLeft:4}}>{pendingEnq}</span>}
          </button>
        ))}
      </div>

      {/* Dashboard */}
      {tab === "dashboard" && (
        <div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:16,marginBottom:28}}>
            {[
              {icon:"📦",label:"Total Orders",val:orders.length,color:"#2d6a4f"},
              {icon:"⏳",label:"Pending Orders",val:pendingOrders,color:"#f59e0b"},
              {icon:"💰",label:"Total Revenue",val:`₹${totalRevenue.toLocaleString()}`,color:"#059669"},
              {icon:"🌾",label:"Products",val:products.length,color:"#6366f1"},
              {icon:"⭐",label:"Reviews Pending",val:pendingReviews,color:"#f4a261"},
              {icon:"📋",label:"Wholesale Enquiries",val:pendingEnq,color:"#0891b2"},
            ].map(s => (
              <div key={s.label} style={{background:"#fff",borderRadius:12,padding:20,boxShadow:"0 1px 8px rgba(0,0,0,0.07)",borderLeft:`4px solid ${s.color}`}}>
                <div style={{fontSize:28,marginBottom:8}}>{s.icon}</div>
                <div style={{fontSize:26,fontWeight:800,color:s.color}}>{s.val}</div>
                <div style={{color:"#888",fontSize:13}}>{s.label}</div>
              </div>
            ))}
          </div>
          <div style={{background:"#fff",borderRadius:12,padding:20,boxShadow:"0 1px 8px rgba(0,0,0,0.07)"}}>
            <h3 style={{color:"#1a3c2e",marginBottom:16}}>Recent Orders</h3>
            {orders.slice(-5).reverse().map(o => (
              <div key={o.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:"1px solid #f0f0f0"}}>
                <div><span style={{fontWeight:700,color:"#1a3c2e",fontSize:13}}>#{o.id}</span> — {o.customer}</div>
                <div style={{display:"flex",gap:12,alignItems:"center"}}>
                  <span style={{fontWeight:700,color:"#2d6a4f"}}>₹{o.total}</span>
                  <span style={{background: o.status==="delivered"?"#d1fae5":o.status==="processing"?"#fef3c7":"#fee2e2",color:o.status==="delivered"?"#059669":o.status==="processing"?"#d97706":"#dc2626",padding:"2px 8px",borderRadius:5,fontSize:11,fontWeight:600}}>{o.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Orders */}
      {tab === "orders" && (
        <div>
          <h2 style={{color:"#1a3c2e",marginBottom:20}}>All Orders ({orders.length})</h2>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            {orders.map(o => (
              <div key={o.id} style={{background:"#fff",borderRadius:12,padding:20,boxShadow:"0 1px 8px rgba(0,0,0,0.07)"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:12}}>
                  <div>
                    <span style={{fontWeight:800,color:"#1a3c2e",fontSize:15}}>#{o.id}</span>
                    <span style={{background: o.type==="wholesale"?"#dbeafe":"#f0faf4",color: o.type==="wholesale"?"#1d4ed8":"#2d6a4f",padding:"2px 8px",borderRadius:5,fontSize:11,fontWeight:600,marginLeft:8}}>{o.type}</span>
                  </div>
                  <div style={{display:"flex",gap:8,alignItems:"center"}}>
                    <select value={o.status} onChange={e=>setOrders(prev=>prev.map(ord=>ord.id===o.id?{...ord,status:e.target.value}:ord))} style={{padding:"6px 10px",borderRadius:7,border:"2px solid #e0e0e0",fontSize:13,cursor:"pointer",outline:"none"}}>
                      {["pending","processing","shipped","delivered","cancelled"].map(s=><option key={s}>{s}</option>)}
                    </select>
                    <button onClick={()=>setOrders(prev=>prev.filter(ord=>ord.id!==o.id))} style={{background:"#fee2e2",border:"none",color:"#dc2626",padding:"6px 10px",borderRadius:7,cursor:"pointer",fontSize:12}}>Delete</button>
                  </div>
                </div>
                <div style={{marginTop:10,display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:8,fontSize:13}}>
                  <div><span style={{color:"#888"}}>Customer:</span> <strong>{o.customer}</strong></div>
                  <div><span style={{color:"#888"}}>Phone:</span> {o.phone}</div>
                  <div><span style={{color:"#888"}}>Date:</span> {o.date}</div>
                  <div><span style={{color:"#888"}}>Total:</span> <strong style={{color:"#2d6a4f"}}>₹{o.total}</strong></div>
                </div>
                <div style={{marginTop:8,fontSize:13,color:"#555"}}>
                  Items: {o.items.map(i=>`${i.name} ×${i.qty}`).join(", ")}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Products */}
      {tab === "products" && (
        <AdminProducts products={products} setProducts={setProducts} />
      )}

      {/* Reviews */}
      {tab === "reviews" && (
        <div>
          <h2 style={{color:"#1a3c2e",marginBottom:20}}>Reviews ({reviews.length})</h2>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            {reviews.map(r => (
              <div key={r.id} style={{background:"#fff",borderRadius:12,padding:18,boxShadow:"0 1px 8px rgba(0,0,0,0.07)",borderLeft:`4px solid ${r.approved?"#2d6a4f":"#f59e0b"}`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:8}}>
                  <div>
                    <strong style={{color:"#1a3c2e"}}>{r.name}</strong> — {r.location}
                    <div style={{color:"#888",fontSize:12}}>{r.date}</div>
                    <div>{"★".repeat(r.rating)}</div>
                    <p style={{color:"#555",fontSize:14,margin:"8px 0 0"}}>{r.comment}</p>
                  </div>
                  <div style={{display:"flex",gap:8}}>
                    {!r.approved && <button onClick={()=>setReviews(prev=>prev.map(rv=>rv.id===r.id?{...rv,approved:true}:rv))} style={{background:"#d1fae5",border:"none",color:"#059669",padding:"6px 12px",borderRadius:7,cursor:"pointer",fontSize:12,fontWeight:600}}>✓ Approve</button>}
                    <button onClick={()=>setReviews(prev=>prev.filter(rv=>rv.id!==r.id))} style={{background:"#fee2e2",border:"none",color:"#dc2626",padding:"6px 12px",borderRadius:7,cursor:"pointer",fontSize:12}}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Wholesale Enquiries */}
      {tab === "wholesale" && (
        <div>
          <h2 style={{color:"#1a3c2e",marginBottom:20}}>Wholesale Enquiries ({enquiries.length})</h2>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            {enquiries.map(e => (
              <div key={e.id} style={{background:"#fff",borderRadius:12,padding:18,boxShadow:"0 1px 8px rgba(0,0,0,0.07)",borderLeft:`4px solid ${e.status==="pending"?"#f59e0b":"#2d6a4f"}`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:8}}>
                  <div style={{flex:1}}>
                    <strong style={{color:"#1a3c2e",fontSize:15}}>{e.name}</strong>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:6,marginTop:8,fontSize:13}}>
                      <div>📞 {e.phone}</div>
                      <div>📧 {e.email||"N/A"}</div>
                      <div>🌾 {e.product}</div>
                      <div>📦 {e.quantity}</div>
                      <div>📅 {e.date}</div>
                    </div>
                    {e.message && <p style={{color:"#555",fontSize:13,marginTop:8,background:"#f9f7f4",padding:10,borderRadius:7}}>{e.message}</p>}
                  </div>
                  <div style={{display:"flex",gap:8,flexDirection:"column"}}>
                    <select value={e.status} onChange={ev=>setEnquiries(prev=>prev.map(en=>en.id===e.id?{...en,status:ev.target.value}:en))} style={{padding:"6px 10px",borderRadius:7,border:"2px solid #e0e0e0",fontSize:13,cursor:"pointer",outline:"none"}}>
                      {["pending","contacted","closed"].map(s=><option key={s}>{s}</option>)}
                    </select>
                    <button onClick={()=>setEnquiries(prev=>prev.filter(en=>en.id!==e.id))} style={{background:"#fee2e2",border:"none",color:"#dc2626",padding:"6px 12px",borderRadius:7,cursor:"pointer",fontSize:12}}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Calculator */}
      {tab === "calculator" && <MillYieldCalculator />}

      {/* Settings */}
      {tab === "settings" && (
        <div style={{background:"#fff",borderRadius:14,padding:28,boxShadow:"0 2px 16px rgba(0,0,0,0.08)",maxWidth:500}}>
          <h2 style={{color:"#1a3c2e",marginBottom:20}}>Settings</h2>
          {[
            {label:"Company Name",val:"Jay Bajrang & Sons Pvt. Ltd."},
            {label:"UPI ID",val:"jaybajrangandsons@upi"},
            {label:"WhatsApp",val:"+91-8789986895"},
            {label:"Email",val:"jaybajrangandsons065@gmail.com"},
          ].map(s => (
            <div key={s.label} style={{marginBottom:16}}>
              <label style={{display:"block",color:"#555",fontSize:13,fontWeight:600,marginBottom:5}}>{s.label}</label>
              <input defaultValue={s.val} style={{width:"100%",padding:"10px 12px",borderRadius:8,border:"2px solid #e0e0e0",fontSize:14,outline:"none",boxSizing:"border-box"}} />
            </div>
          ))}
          <div style={{marginBottom:16}}>
            <label style={{display:"block",color:"#555",fontSize:13,fontWeight:600,marginBottom:5}}>Admin Password Change</label>
            <input type="password" placeholder="Naya password" style={{width:"100%",padding:"10px 12px",borderRadius:8,border:"2px solid #e0e0e0",fontSize:14,outline:"none",boxSizing:"border-box"}} />
          </div>
          <button style={{background:"linear-gradient(135deg,#2d6a4f,#40916c)",border:"none",color:"#fff",padding:"12px 24px",borderRadius:9,fontSize:14,fontWeight:700,cursor:"pointer"}}>Save Changes</button>
        </div>
      )}
    </div>
  );
}

function AdminProducts({ products, setProducts }) {
  const [editing, setEditing] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({name:"",category:"basmati",price:"",unit:"",stock:"",description:"",image:"🍚"});

  const saveEdit = () => {
    setProducts(prev => prev.map(p => p.id===editing.id ? {...editing} : p));
    setEditing(null);
  };
  const addProduct = () => {
    if(!form.name||!form.price) return;
    setProducts(prev => [...prev, {...form, id: Date.now(), price: +form.price, stock: +form.stock}]);
    setForm({name:"",category:"basmati",price:"",unit:"",stock:"",description:"",image:"🍚"});
    setShowAdd(false);
  };

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
        <h2 style={{color:"#1a3c2e",margin:0}}>Products ({products.length})</h2>
        <button onClick={()=>setShowAdd(!showAdd)} style={{background:"linear-gradient(135deg,#2d6a4f,#40916c)",border:"none",color:"#fff",padding:"10px 20px",borderRadius:8,cursor:"pointer",fontWeight:700,fontSize:13}}>+ Add Product</button>
      </div>
      {showAdd && (
        <div style={{background:"#f0faf4",borderRadius:12,padding:20,marginBottom:20,border:"2px dashed #2d6a4f"}}>
          <h3 style={{color:"#1a3c2e",marginBottom:16}}>New Product</h3>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:12}}>
            {[{l:"Name",k:"name"},{l:"Price (₹)",k:"price"},{l:"Unit",k:"unit"},{l:"Stock",k:"stock"}].map(f=>(
              <div key={f.k}>
                <label style={{display:"block",fontSize:12,color:"#555",marginBottom:3}}>{f.l}</label>
                <input value={form[f.k]} onChange={e=>setForm(p=>({...p,[f.k]:e.target.value}))} style={{width:"100%",padding:"9px 10px",borderRadius:7,border:"2px solid #e0e0e0",fontSize:13,outline:"none",boxSizing:"border-box"}} />
              </div>
            ))}
          </div>
          <div style={{marginTop:12}}>
            <label style={{display:"block",fontSize:12,color:"#555",marginBottom:3}}>Description</label>
            <input value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} style={{width:"100%",padding:"9px 10px",borderRadius:7,border:"2px solid #e0e0e0",fontSize:13,outline:"none",boxSizing:"border-box"}} />
          </div>
          <div style={{display:"flex",gap:10,marginTop:14}}>
            <button onClick={addProduct} style={{background:"#2d6a4f",border:"none",color:"#fff",padding:"10px 20px",borderRadius:8,cursor:"pointer",fontWeight:700,fontSize:13}}>Add Product</button>
            <button onClick={()=>setShowAdd(false)} style={{background:"#f0f0f0",border:"none",color:"#555",padding:"10px 16px",borderRadius:8,cursor:"pointer",fontSize:13}}>Cancel</button>
          </div>
        </div>
      )}
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {products.map(p => (
          <div key={p.id} style={{background:"#fff",borderRadius:12,padding:16,boxShadow:"0 1px 8px rgba(0,0,0,0.07)"}}>
            {editing?.id === p.id ? (
              <div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:10,marginBottom:10}}>
                  {[{l:"Name",k:"name"},{l:"Price",k:"price"},{l:"Unit",k:"unit"},{l:"Stock",k:"stock"}].map(f=>(
                    <div key={f.k}>
                      <label style={{display:"block",fontSize:11,color:"#888",marginBottom:2}}>{f.l}</label>
                      <input value={editing[f.k]} onChange={e=>setEditing(p=>({...p,[f.k]:e.target.value}))} style={{width:"100%",padding:"7px 9px",borderRadius:6,border:"2px solid #2d6a4f",fontSize:13,outline:"none",boxSizing:"border-box"}} />
                    </div>
                  ))}
                </div>
                <div style={{display:"flex",gap:8}}>
                  <button onClick={saveEdit} style={{background:"#2d6a4f",border:"none",color:"#fff",padding:"8px 16px",borderRadius:7,cursor:"pointer",fontSize:13,fontWeight:600}}>Save</button>
                  <button onClick={()=>setEditing(null)} style={{background:"#f0f0f0",border:"none",color:"#555",padding:"8px 12px",borderRadius:7,cursor:"pointer",fontSize:13}}>Cancel</button>
                </div>
              </div>
            ) : (
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10}}>
                <div style={{display:"flex",gap:12,alignItems:"center"}}>
                  <span style={{fontSize:28}}>{p.image}</span>
                  <div>
                    <div style={{fontWeight:700,color:"#1a3c2e",fontSize:14}}>{p.name} — {p.unit}</div>
                    <div style={{color:"#888",fontSize:12}}>₹{p.price} · Stock: {p.stock} · {p.category}</div>
                  </div>
                </div>
                <div style={{display:"flex",gap:8}}>
                  <button onClick={()=>setEditing({...p})} style={{background:"#e0f2fe",border:"none",color:"#0284c7",padding:"6px 12px",borderRadius:7,cursor:"pointer",fontSize:12,fontWeight:600}}>Edit</button>
                  <button onClick={()=>setProducts(prev=>prev.filter(pr=>pr.id!==p.id))} style={{background:"#fee2e2",border:"none",color:"#dc2626",padding:"6px 12px",borderRadius:7,cursor:"pointer",fontSize:12}}>Delete</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── FOOTER ──────────────────────────────────────────────────────────────────
function Footer({ nav }) {
  return (
    <footer style={{background:"#1a3c2e",color:"#a8d5b5",padding:"48px 20px 24px"}}>
      <div style={{maxWidth:1100,margin:"0 auto",display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:32,marginBottom:32}}>
        <div>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
            <div style={{width:36,height:36,background:"linear-gradient(135deg,#f4a261,#e76f51)",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>🌾</div>
            <div>
              <div style={{color:"#fff",fontWeight:800,fontSize:15}}>JAY BAJRANG & SONS</div>
              <div style={{color:"#a8d5b5",fontSize:10,letterSpacing:1}}>PVT. LTD.</div>
            </div>
          </div>
          <p style={{fontSize:13,lineHeight:1.7,color:"#82c99a"}}>Har Ek Dana Desh Ka — Premium quality rice from the heart of East Champaran, Bihar.</p>
        </div>
        <div>
          <div style={{color:"#fff",fontWeight:700,marginBottom:12}}>Quick Links</div>
          {["home","products","about","wholesale","reviews","contact"].map(p => (
            <div key={p} onClick={()=>nav(p)} style={{cursor:"pointer",padding:"4px 0",fontSize:13,textTransform:"capitalize",color:"#82c99a"}}>{p}</div>
          ))}
        </div>
        <div>
          <div style={{color:"#fff",fontWeight:700,marginBottom:12}}>Contact</div>
          <div style={{fontSize:13,lineHeight:2}}>
            <div>📞 +91-8789986895</div>
            <div>📞 +91-9430886117</div>
            <div>📧 jaybajrangandsons065@gmail.com</div>
            <div>📍 Shekhauna, P.O. Bagaha</div>
            <div>East Champaran, Bihar 845315</div>
          </div>
        </div>
        <div>
          <div style={{color:"#fff",fontWeight:700,marginBottom:12}}>Admin</div>
          <button onClick={()=>nav("admin")} style={{background:"rgba(255,255,255,0.1)",border:"1px solid rgba(255,255,255,0.2)",color:"#a8d5b5",padding:"8px 16px",borderRadius:7,cursor:"pointer",fontSize:13}}>Admin Login 🔐</button>
          <div style={{marginTop:16,fontSize:13,color:"#6aaa7e"}}>
            <div>🏭 Mill: Nimoia East, Bihar</div>
            <div style={{marginTop:4}}>Technology: Satake (Japan) + AgroMach</div>
          </div>
        </div>
      </div>
      <div style={{borderTop:"1px solid rgba(255,255,255,0.1)",paddingTop:20,textAlign:"center",fontSize:12,color:"#5a8a6a"}}>
        © 2024 Jay Bajrang & Sons Pvt. Ltd. · Champaran Rice · All Rights Reserved
      </div>
    </footer>
  );
}
