import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingBag, 
  LayoutDashboard, 
  MessageSquare, 
  Truck, 
  TrendingUp, 
  User, 
  Menu, 
  X, 
  ChevronRight,
  Plus,
  Minus,
  Star,
  Calendar,
  Package,
  Zap,
  ArrowRight,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  BrainCircuit
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ReactMarkdown from 'react-markdown';
import { format } from 'date-fns';
import { getDemandForecast, getSmartPricing, getVendorAssistantResponse } from './services/geminiService';
import { Product, Vendor, Order, ForecastData, Supplier } from './types';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Mock Data ---
const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Whole Lechon (Small)',
    description: 'Perfect for small family gatherings. Crispy skin, tender meat.',
    pricePerKg: 850,
    minOrderKg: 10,
    image: '/whole lechon.png',
    vendorId: 'v1',
    vendorName: 'Mila\'s Lechon Toril',
    rating: 4.8
  },
  {
    id: '2',
    name: 'Lechon Belly Roll',
    description: 'Boneless, marinated with lemongrass and local spices.',
    pricePerKg: 950,
    minOrderKg: 2,
    image: '/belly roll.png',
    vendorId: 'v2',
    vendorName: 'Davao Best Lechon',
    rating: 4.9
  },
  {
    id: '3',
    name: 'Lechon Chopped (Per Kilo)',
    description: 'Freshly chopped lechon, served with signature sauce.',
    pricePerKg: 800,
    minOrderKg: 1,
    image: '/chopped.png',
    vendorId: 'v1',
    vendorName: 'Mila\'s Lechon Toril',
    rating: 4.7
  }
];

const MOCK_SUPPLIERS: Supplier[] = [
  { id: 's1', name: 'Davao Hog Farm', type: 'hog', contact: '0912-345-6789' },
  { id: 's2', name: 'Toril Charcoal Supply', type: 'charcoal', contact: '0998-765-4321' },
  { id: 's3', name: 'Mindanao Spice Hub', type: 'spices', contact: '0917-111-2222' }
];

// --- Components ---

const Button = ({ className, variant = 'primary', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' }) => {
  const variants = {
    primary: 'bg-primary text-white hover:bg-primary/90',
    secondary: 'bg-accent text-white hover:bg-accent/90',
    outline: 'border border-primary text-primary hover:bg-primary/5',
    ghost: 'hover:bg-primary/5 text-primary'
  };
  return (
    <button 
      className={cn('px-4 py-2 rounded-full font-medium transition-all active:scale-95 disabled:opacity-50', variants[variant], className)}
      {...props}
    />
  );
};

const Card = ({ children, className }: { children: React.ReactNode, className?: string }) => (
  <div className={cn('bg-white rounded-3xl p-6 card-shadow border border-black/5', className)}>
    {children}
  </div>
);

const Badge = ({ children, className }: { children: React.ReactNode, className?: string }) => (
  <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary', className)}>
    {children}
  </span>
);

// --- Business Tools Component ---

function BusinessTools() {
  // Production Cost State
  const [feedCost, setFeedCost] = useState(0);
  const [laborCost, setLaborCost] = useState(0);
  const [waterCost, setWaterCost] = useState(0);
  const [electricityCost, setElectricityCost] = useState(0);
  const totalProductionCost = feedCost + laborCost + waterCost + electricityCost;

  // Live Weight State
  const [heartGirth, setHeartGirth] = useState(0);
  const [pigLength, setPigLength] = useState(0);
  const girtResult = heartGirth * heartGirth;
  const totalLiveWeight = (girtResult * pigLength) * 69.3;

  // Status Spending State
  const [highStatusSpending, setHighStatusSpending] = useState(0);
  const [totalSpending, setTotalSpending] = useState(0);
  const statusSpendingPercentage = totalSpending > 0 ? (highStatusSpending / totalSpending) * 100 : 0;

  // Overspending State
  const [holidayAFC, setHolidayAFC] = useState(0);
  const [plannedFoodBudget, setPlannedFoodBudget] = useState(0);
  const overspendingPercentage = plannedFoodBudget > 0 ? ((holidayAFC - plannedFoodBudget) / plannedFoodBudget) * 100 : 0;

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <h3 className="text-3xl font-serif font-bold">Business Calculators</h3>
        <Badge className="bg-primary/10 text-primary">Vendor Tools</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Production Cost Calculator */}
        <Card className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 text-primary rounded-xl"><Zap size={24} /></div>
            <h4 className="text-xl font-serif font-bold">Production Cost Calculator</h4>
          </div>
          <p className="text-sm text-ink/60">Sum of all fixed and variable expenses incurred to produce a specific quantity.</p>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-ink/40 uppercase">Feed Cost (₱)</label>
              <input 
                type="number" 
                value={feedCost || ''} 
                onChange={(e) => setFeedCost(Number(e.target.value))}
                className="w-full bg-secondary p-3 rounded-xl border border-black/5 text-sm" 
                placeholder="0.00"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-ink/40 uppercase">Labor Cost (₱)</label>
              <input 
                type="number" 
                value={laborCost || ''} 
                onChange={(e) => setLaborCost(Number(e.target.value))}
                className="w-full bg-secondary p-3 rounded-xl border border-black/5 text-sm" 
                placeholder="0.00"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-ink/40 uppercase">Water Cost (₱)</label>
              <input 
                type="number" 
                value={waterCost || ''} 
                onChange={(e) => setWaterCost(Number(e.target.value))}
                className="w-full bg-secondary p-3 rounded-xl border border-black/5 text-sm" 
                placeholder="0.00"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-ink/40 uppercase">Electricity Cost (₱)</label>
              <input 
                type="number" 
                value={electricityCost || ''} 
                onChange={(e) => setElectricityCost(Number(e.target.value))}
                className="w-full bg-secondary p-3 rounded-xl border border-black/5 text-sm" 
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="p-4 bg-primary text-white rounded-2xl flex justify-between items-center">
            <div className="text-sm font-bold uppercase opacity-70">Total Production Cost</div>
            <div className="text-2xl font-serif font-bold">₱{totalProductionCost.toLocaleString()}</div>
          </div>
        </Card>

        {/* Pig Weight Estimator */}
        <Card className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent/10 text-accent rounded-xl"><TrendingUp size={24} /></div>
            <h4 className="text-xl font-serif font-bold">Live Weight Estimator</h4>
          </div>
          <p className="text-sm text-ink/60">Estimate the pig's weight in kilograms using body measurements.</p>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-ink/40 uppercase">Heart Girth (meters)</label>
              <input 
                type="number" 
                step="0.01"
                value={heartGirth || ''} 
                onChange={(e) => setHeartGirth(Number(e.target.value))}
                className="w-full bg-secondary p-3 rounded-xl border border-black/5 text-sm" 
                placeholder="e.g. 1.2"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-ink/40 uppercase">Length (meters)</label>
              <input 
                type="number" 
                step="0.01"
                value={pigLength || ''} 
                onChange={(e) => setPigLength(Number(e.target.value))}
                className="w-full bg-secondary p-3 rounded-xl border border-black/5 text-sm" 
                placeholder="e.g. 1.5"
              />
            </div>
          </div>

          <div className="p-4 bg-accent text-white rounded-2xl flex justify-between items-center">
            <div className="text-sm font-bold uppercase opacity-70">Estimated Live Weight</div>
            <div className="text-2xl font-serif font-bold">{totalLiveWeight.toFixed(2)} kg</div>
          </div>
          <p className="text-[10px] text-ink/40 italic">Formula: (Girth² × Length) × 69.3</p>
        </Card>

        {/* Status Spending Percentage */}
        <Card className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 text-indigo-500 rounded-xl"><User size={24} /></div>
            <h4 className="text-xl font-serif font-bold">Status Spending Analytics</h4>
          </div>
          <p className="text-sm text-ink/60">Percentage of spending on high social status categories (e.g., electronics, air travel).</p>
          
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-ink/40 uppercase">High Status Spending (₱)</label>
              <input 
                type="number" 
                value={highStatusSpending || ''} 
                onChange={(e) => setHighStatusSpending(Number(e.target.value))}
                className="w-full bg-secondary p-3 rounded-xl border border-black/5 text-sm" 
                placeholder="0.00"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-ink/40 uppercase">Total Spending (₱)</label>
              <input 
                type="number" 
                value={totalSpending || ''} 
                onChange={(e) => setTotalSpending(Number(e.target.value))}
                className="w-full bg-secondary p-3 rounded-xl border border-black/5 text-sm" 
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="p-4 bg-indigo-500 text-white rounded-2xl flex justify-between items-center">
            <div className="text-sm font-bold uppercase opacity-70">Status Spending %</div>
            <div className="text-2xl font-serif font-bold">{statusSpendingPercentage.toFixed(1)}%</div>
          </div>
        </Card>

        {/* Overspending % Calculator */}
        <Card className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-500/10 text-rose-500 rounded-xl"><AlertCircle size={24} /></div>
            <h4 className="text-xl font-serif font-bold">Holiday Overspending %</h4>
          </div>
          <p className="text-sm text-ink/60">Compares actual holiday food consumption (AFC) against planned budget.</p>
          
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-ink/40 uppercase">Holiday AFC (₱)</label>
              <input 
                type="number" 
                value={holidayAFC || ''} 
                onChange={(e) => setHolidayAFC(Number(e.target.value))}
                className="w-full bg-secondary p-3 rounded-xl border border-black/5 text-sm" 
                placeholder="e.g. Noche Buena spending"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-ink/40 uppercase">Planned Food Budget (₱)</label>
              <input 
                type="number" 
                value={plannedFoodBudget || ''} 
                onChange={(e) => setPlannedFoodBudget(Number(e.target.value))}
                className="w-full bg-secondary p-3 rounded-xl border border-black/5 text-sm" 
                placeholder="Baseline monthly budget"
              />
            </div>
          </div>

          <div className={cn(
            "p-4 rounded-2xl flex justify-between items-center text-white",
            overspendingPercentage > 0 ? "bg-rose-500" : "bg-green-500"
          )}>
            <div className="text-sm font-bold uppercase opacity-70">Overspending %</div>
            <div className="text-2xl font-serif font-bold">{overspendingPercentage.toFixed(1)}%</div>
          </div>
          <p className="text-[10px] text-ink/40 italic">Formula: ((Holiday AFC - Planned) / Planned) × 100</p>
        </Card>
      </div>
    </div>
  );
}

// --- Main App ---

export default function App() {
  const [view, setView] = useState<'customer' | 'vendor'>('customer');
  const [activeTab, setActiveTab] = useState('marketplace');
  const [cart, setCart] = useState<{product: Product, qty: number}[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 glass border-b border-black/5 px-4 py-3 md:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center overflow-hidden border-2 border-primary shadow-sm">
            <img 
              src="/LechGo Logo.png" 
              alt="LechGo Logo" 
              className="w-full h-full object-contain p-1"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-primary">LechGo</h1>
        </div>

        <div className="hidden md:flex items-center gap-8">
          <button onClick={() => setView('customer')} className={cn("text-sm font-medium transition-colors", view === 'customer' ? "text-primary" : "text-ink/50")}>Customer</button>
          <button onClick={() => setView('vendor')} className={cn("text-sm font-medium transition-colors", view === 'vendor' ? "text-primary" : "text-ink/50")}>Vendor Portal</button>
        </div>

        <div className="flex items-center gap-4">
          <Button variant="ghost" className="p-2 md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X /> : <Menu />}
          </Button>
          <div className="relative">
            <Button variant="outline" className="p-2 rounded-full">
              <ShoppingBag size={20} />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-accent text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {cart.length}
                </span>
              )}
            </Button>
          </div>
          <Button variant="primary" className="hidden md:flex items-center gap-2">
            <User size={18} />
            Login
          </Button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden fixed inset-0 z-40 bg-secondary pt-20 px-6 flex flex-col gap-6"
          >
            <button onClick={() => { setView('customer'); setIsMenuOpen(false); }} className="text-2xl font-serif">Marketplace</button>
            <button onClick={() => { setView('vendor'); setIsMenuOpen(false); }} className="text-2xl font-serif">Vendor Portal</button>
            <hr className="border-black/10" />
            <Button className="w-full">Sign In</Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8">
        {view === 'customer' ? (
          <CustomerView cart={cart} setCart={setCart} />
        ) : (
          <VendorView />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-ink text-white/50 py-12 px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-3 text-white mb-4">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center overflow-hidden">
                <img 
                  src="/lechgo logo.png" 
                  alt="LechGo Logo" 
                  className="w-full h-full object-contain p-1"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h2 className="text-xl font-bold">LechGo</h2>
            </div>
            <p className="text-sm max-w-sm">
              Modernizing the traditional lechon industry in Mindanao. Connecting families, vendors, and farmers through AI-driven sustainability.
            </p>
          </div>
          <div>
            <h3 className="text-white font-medium mb-4">Links</h3>
            <ul className="text-sm space-y-2">
              <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Vendor Registration</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Farmer Program</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-medium mb-4">Contact</h3>
            <ul className="text-sm space-y-2">
              <li>Toril, Davao City, Mindanao</li>
              <li>hello@lechgo.ph</li>
              <li>+63 912 345 6789</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-white/10 text-xs flex flex-col md:flex-row justify-between gap-4">
          <p>© 2026 LechGo. Supporting SDG 8 & SDG 12.</p>
          <p>Made with ❤️ for Mindanao.</p>
        </div>
      </footer>
    </div>
  );
}

// --- Customer View ---

function CustomerView({ cart, setCart }: { cart: any[], setCart: any }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isAIOptimizerOpen, setIsAIOptimizerOpen] = useState(false);

  const addToCart = (product: Product) => {
    setCart([...cart, { product, qty: 1 }]);
  };

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="relative h-[400px] md:h-[500px] rounded-[40px] overflow-hidden">
        <img 
          src="/background.jpg" 
          className="absolute inset-0 w-full h-full object-cover"
          referrerPolicy="no-referrer"
          alt="Lechon Hero"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent flex flex-col justify-center p-8 md:p-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-xl space-y-6"
          >
            <Badge className="bg-accent/20 text-accent border border-accent/30">New: Portion-Based Ordering</Badge>
            <h2 className="text-5xl md:text-7xl text-white font-serif leading-[0.9] font-bold">
              Tradition <br /> <span className="italic text-accent">Modernized.</span>
            </h2>
            <p className="text-white/80 text-lg">
              Order authentic Mindanao lechon directly from local masters. Save up to 30% with our AI-powered portion optimizer.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button variant="secondary" className="px-8 py-4 text-lg">Order Now</Button>
              <Button 
                variant="outline" 
                className="px-8 py-4 text-lg border-white text-white hover:bg-white/10 flex items-center gap-2"
                onClick={() => setIsAIOptimizerOpen(true)}
              >
                <BrainCircuit size={20} />
                AI Budget Helper
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <div className="flex items-center gap-4 overflow-x-auto pb-4 no-scrollbar">
        {['All', 'Whole Lechon', 'Belly Roll', 'Chopped', 'Bundles'].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={cn(
              "px-6 py-2 rounded-full text-sm font-medium border transition-all whitespace-nowrap",
              selectedCategory === cat 
                ? "bg-primary text-white border-primary" 
                : "bg-white text-ink/60 border-black/10 hover:border-primary/30"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Marketplace Grid */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-3xl font-serif font-bold">Featured Lechoneros</h3>
          <Button variant="ghost" className="flex items-center gap-1">View All <ChevronRight size={16} /></Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {MOCK_PRODUCTS.map((product) => (
            <Card key={product.id} className="group overflow-hidden p-0 flex flex-col">
              <div className="relative h-64 overflow-hidden">
                <img 
                  src={product.image} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                  alt={product.name}
                />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-2 py-1 rounded-lg flex items-center gap-1 text-xs font-bold shadow-sm">
                  <Star size={12} className="text-yellow-500 fill-yellow-500" />
                  {product.rating}
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-xl font-serif font-bold">{product.name}</h4>
                  <span className="text-primary font-bold">₱{product.pricePerKg}/kg</span>
                </div>
                <p className="text-sm text-ink/60 mb-4 line-clamp-2">{product.description}</p>
                <div className="flex items-center gap-2 text-xs text-ink/40 mb-6">
                  <MapPin size={14} />
                  {product.vendorName}
                </div>
                <div className="mt-auto flex items-center gap-4">
                  <Button variant="outline" className="flex-1" onClick={() => addToCart(product)}>Add to Cart</Button>
                  <Button variant="primary" className="flex-1">Pre-order</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* AI Optimizer Modal */}
      <AnimatePresence>
        {isAIOptimizerOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsAIOptimizerOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-secondary w-full max-w-2xl rounded-[32px] overflow-hidden shadow-2xl"
            >
              <div className="bg-primary p-8 text-white relative">
                <button 
                  onClick={() => setIsAIOptimizerOpen(false)}
                  className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
                <div className="flex items-center gap-3 mb-4">
                  <BrainCircuit size={32} className="text-accent" />
                  <h3 className="text-3xl font-serif font-bold">AI Portion Optimizer</h3>
                </div>
                <p className="text-white/70">Tell us about your event, and we'll recommend the perfect budget-friendly bundle.</p>
              </div>
              <div className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-ink/40">Number of Guests</label>
                    <div className="flex items-center gap-4 bg-white p-3 rounded-2xl border border-black/5">
                      <button className="p-1 hover:bg-primary/5 rounded-lg"><Minus size={18} /></button>
                      <span className="flex-1 text-center font-bold">25</span>
                      <button className="p-1 hover:bg-primary/5 rounded-lg"><Plus size={18} /></button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-ink/40">Budget (₱)</label>
                    <input type="number" placeholder="e.g. 5000" className="w-full bg-white p-3 rounded-2xl border border-black/5 focus:outline-none focus:ring-2 focus:ring-primary/20" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink/40">Event Type</label>
                  <select className="w-full bg-white p-3 rounded-2xl border border-black/5 focus:outline-none focus:ring-2 focus:ring-primary/20">
                    <option>Birthday Party</option>
                    <option>Graduation Celebration</option>
                    <option>Wedding</option>
                    <option>Fiesta</option>
                  </select>
                </div>
                <Button variant="secondary" className="w-full py-4 text-lg flex items-center justify-center gap-2">
                  <Zap size={20} />
                  Generate Smart Recommendation
                </Button>
                
                <div className="bg-white/50 border border-dashed border-primary/20 p-6 rounded-2xl">
                  <div className="flex items-center gap-2 text-primary font-bold mb-2">
                    <CheckCircle2 size={18} />
                    LechGo Recommendation
                  </div>
                  <p className="text-sm text-ink/60">
                    For 25 guests, we recommend a **10kg Whole Lechon** plus a **Family Sides Bundle**. 
                    Estimated cost: **₱9,200** (Saves ₱1,500 vs. individual orders).
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Vendor View ---

function VendorView() {
  const [activeSubTab, setActiveSubTab] = useState('dashboard');
  const [forecast, setForecast] = useState<ForecastData[]>([]);
  const [loadingForecast, setLoadingForecast] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  useEffect(() => {
    fetchForecast();
  }, []);

  const fetchForecast = async () => {
    setLoadingForecast(true);
    try {
      const data = await getDemandForecast('Davao City', 'March');
      setForecast(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingForecast(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-8">
      {/* Sidebar */}
      <aside className="w-full md:w-64 space-y-2">
        {[
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'inventory', label: 'Inventory', icon: Package },
          { id: 'suppliers', label: 'Suppliers', icon: Truck },
          { id: 'analytics', label: 'AI Analytics', icon: TrendingUp },
          { id: 'tools', label: 'Business Tools', icon: BrainCircuit },
          { id: 'orders', label: 'Orders', icon: ShoppingBag },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveSubTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all",
              activeSubTab === item.id 
                ? "bg-primary text-white shadow-lg shadow-primary/20" 
                : "text-ink/60 hover:bg-primary/5"
            )}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </aside>

      {/* Content */}
      <div className="flex-1 space-y-8">
        {activeSubTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-primary text-white">
                <div className="flex justify-end items-start mb-4">
                  <Badge className="bg-white/20 text-white border-none">+12%</Badge>
                </div>
                <div className="text-xs opacity-60 uppercase tracking-widest font-bold">Monthly Revenue</div>
                <div className="text-3xl font-serif font-bold mt-1">₱142,500</div>
              </Card>
              <Card>
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-primary/5 rounded-xl text-primary"><ShoppingBag size={24} /></div>
                  <Badge>Active</Badge>
                </div>
                <div className="text-xs text-ink/40 uppercase tracking-widest font-bold">Pending Orders</div>
                <div className="text-3xl font-serif font-bold mt-1">18</div>
              </Card>
              <Card>
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-accent/5 rounded-xl text-accent"><AlertCircle size={24} /></div>
                  <Badge className="bg-accent/10 text-accent">Low Stock</Badge>
                </div>
                <div className="text-xs text-ink/40 uppercase tracking-widest font-bold">Charcoal Supply</div>
                <div className="text-3xl font-serif font-bold mt-1">12 kg</div>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="h-[400px] flex flex-col">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-xl font-serif font-bold">AI Demand Forecast</h4>
                  <Button variant="ghost" className="p-2" onClick={fetchForecast} disabled={loadingForecast}>
                    <Calendar size={18} />
                  </Button>
                </div>
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={forecast}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                      <XAxis dataKey="date" tick={{fontSize: 10}} axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                      />
                      <Bar dataKey="predictedDemand" fill="#5A5A40" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 p-4 bg-primary/5 rounded-2xl flex items-start gap-3">
                  <BrainCircuit size={20} className="text-primary mt-1 shrink-0" />
                  <p className="text-xs text-ink/60">
                    {forecast[0]?.reason || "Forecasting demand based on local graduation season in Davao City."}
                  </p>
                </div>
              </Card>

              <Card className="flex flex-col">
                <h4 className="text-xl font-serif font-bold mb-6">Recent Orders</h4>
                <div className="space-y-4 flex-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-secondary/50 rounded-2xl border border-black/5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center font-bold text-primary">
                          {String.fromCharCode(64 + i)}
                        </div>
                        <div>
                          <div className="font-bold text-sm">Customer #{1000 + i}</div>
                          <div className="text-xs text-ink/40">Whole Lechon (Small)</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-sm">₱8,500</div>
                        <div className="text-[10px] text-green-600 font-bold uppercase">Confirmed</div>
                      </div>
                    </div>
                  ))}
                </div>
                <Button variant="outline" className="w-full mt-6">View All Orders</Button>
              </Card>
            </div>
          </div>
        )}

        {activeSubTab === 'suppliers' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-3xl font-serif font-bold">Supplier Coordination</h3>
              <Button variant="primary" className="flex items-center gap-2"><Plus size={18} /> Add Supplier</Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {MOCK_SUPPLIERS.map((s) => (
                <Card key={s.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/5 rounded-2xl text-primary">
                      {s.type === 'hog' ? <Package size={24} /> : s.type === 'charcoal' ? <Zap size={24} /> : <Truck size={24} />}
                    </div>
                    <div>
                      <div className="font-bold">{s.name}</div>
                      <div className="text-xs text-ink/40 capitalize">{s.type} Supplier</div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="p-2 rounded-xl"><MessageSquare size={18} /></Button>
                    <Button variant="primary" className="p-2 rounded-xl"><Truck size={18} /></Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeSubTab === 'analytics' && (
          <div className="space-y-8">
            <h3 className="text-3xl font-serif font-bold">AI Business Insights</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-accent/10 text-accent rounded-xl"><TrendingUp size={24} /></div>
                  <h4 className="text-xl font-serif font-bold">Smart Pricing Tool</h4>
                </div>
                <p className="text-sm text-ink/60">Optimize your margins based on current market costs in Mindanao.</p>
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-ink/40 uppercase">Pork Cost (per kg)</label>
                    <input type="number" defaultValue={220} className="w-full bg-secondary p-3 rounded-xl border border-black/5" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-ink/40 uppercase">Feed/Overhead Cost</label>
                    <input type="number" defaultValue={1500} className="w-full bg-secondary p-3 rounded-xl border border-black/5" />
                  </div>
                  <Button variant="secondary" className="w-full py-3">Calculate Optimal Price</Button>
                </div>
                <div className="p-4 bg-accent/5 border border-accent/20 rounded-2xl">
                  <div className="text-xs text-accent font-bold uppercase mb-1">Recommended Selling Price</div>
                  <div className="text-2xl font-serif font-bold text-ink">₱850.00 / kg</div>
                  <p className="text-[10px] text-ink/40 mt-2 italic">Based on 35% margin and current Toril market trends.</p>
                </div>
              </Card>

              <Card className="bg-ink text-white space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/10 text-white rounded-xl"><AlertCircle size={24} /></div>
                  <h4 className="text-xl font-serif font-bold">Risk Mitigation (ASF)</h4>
                </div>
                <p className="text-sm text-white/60">Monitoring African Swine Fever reports in your supply chain region.</p>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10">
                    <span className="text-sm">Toril District</span>
                    <Badge className="bg-green-500/20 text-green-400 border-none">Low Risk</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10">
                    <span className="text-sm">Davao South</span>
                    <Badge className="bg-yellow-500/20 text-yellow-400 border-none">Moderate</Badge>
                  </div>
                </div>
                <div className="p-4 bg-white/5 rounded-2xl">
                  <h5 className="text-sm font-bold mb-2">AI Suggestion</h5>
                  <p className="text-xs text-white/40">Consider diversifying hog suppliers from North Davao to maintain 100% supply resilience.</p>
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeSubTab === 'tools' && <BusinessTools />}
      </div>

      {/* AI Assistant Floating Button */}
      <div className="fixed bottom-8 right-8 z-50">
        <AnimatePresence>
          {isAssistantOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="absolute bottom-20 right-0 w-80 md:w-96 bg-white rounded-[32px] shadow-2xl overflow-hidden border border-black/5 flex flex-col h-[500px]"
            >
              <div className="bg-primary p-6 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center overflow-hidden">
                    <img 
                      src="/lechgo logo.png" 
                      alt="LechGo Logo" 
                      className="w-full h-full object-contain p-1"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <div className="font-bold">LechGo Assistant</div>
                    <div className="text-[10px] opacity-60 uppercase tracking-widest">Always Online</div>
                  </div>
                </div>
                <button onClick={() => setIsAssistantOpen(false)}><X size={20} /></button>
              </div>
              <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-secondary/30">
                <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm text-sm border border-black/5">
                  Maayong adlaw! I'm your LechGo assistant. How can I help your business today?
                </div>
                <div className="bg-primary/10 p-4 rounded-2xl rounded-tr-none text-sm self-end ml-12 border border-primary/10">
                  How much charcoal should I order for next week?
                </div>
                <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm text-sm border border-black/5">
                  Based on the graduation season forecast, you'll likely need **45kg of charcoal** to cover the predicted 12 whole lechon orders. Shall I contact Toril Charcoal Supply for you?
                </div>
              </div>
              <div className="p-4 bg-white border-t border-black/5 flex gap-2">
                <input 
                  type="text" 
                  placeholder="Ask anything..." 
                  className="flex-1 bg-secondary px-4 py-2 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <Button className="p-2 rounded-full"><ArrowRight size={20} /></Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <button 
          onClick={() => setIsAssistantOpen(!isAssistantOpen)}
          className="w-16 h-16 bg-accent text-white rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition-transform active:scale-95"
        >
          {isAssistantOpen ? <X size={32} /> : <MessageSquare size={32} />}
        </button>
      </div>
    </div>
  );
}
