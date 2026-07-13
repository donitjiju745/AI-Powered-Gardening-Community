import { useState, useRef } from 'react';
import { Send, ImagePlus, Layers, Sprout, Droplets, Sun, FlaskConical, Bot, User, Loader2, Leaf, X } from 'lucide-react';

const API_BASE = 'http://localhost:8000';

const GUIDE_SECTIONS = [
  { key: 'soil', label: 'Soil Digging', icon: Layers, color: '#a9723f' },
  { key: 'planting', label: 'Planting', icon: Sprout, color: '#8bc34a' },
  { key: 'watering', label: 'Watering', icon: Droplets, color: '#4fb0c6' },
  { key: 'sunlight', label: 'Sunlight', icon: Sun, color: '#f2c14e' },
  { key: 'fertilizers', label: 'Fertilizers', icon: FlaskConical, color: '#9ccc65' },
];

function GuideCard({ guide }) {
  return (
    <div className="mt-3 grid sm:grid-cols-2 gap-3">
      {GUIDE_SECTIONS.map(({ key, label, icon: Icon, color }) => (
        <div key={key} className="p-4 rounded-xl bg-[#0e1912] border border-[#1e2f22]">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}22` }}>
              <Icon size={14} style={{ color }} />
            </span>
            <span className="text-sm font-semibold">{label}</span>
          </div>
          <ul className="space-y-1.5">
            {guide[key].map((step, i) => (
              <li key={i} className="text-xs text-[#a9b8a9] leading-relaxed flex gap-2">
                <span className="text-[#8bc34a]">&bull;</span>{step}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function GrowthVisual({ stage, plantName }) {
  const leafCount = Math.min(stage, 4);
  const leafConfigs = [
    { bottom: 'bottom-24', translate: '-translate-x-[44px]', rotate: 'rotate-[-25deg]', size: 'w-14 h-8', color: '#8bc34a' },
    { bottom: 'bottom-36', translate: 'translate-x-[14px]', rotate: 'rotate-[20deg]', size: 'w-16 h-9', color: '#7cb342' },
    { bottom: 'bottom-48', translate: '-translate-x-[26px]', rotate: 'rotate-[-15deg]', size: 'w-12 h-7', color: '#9ccc65' },
    { bottom: 'bottom-60', translate: 'translate-x-[10px]', rotate: 'rotate-[18deg]', size: 'w-12 h-7', color: '#a5d6a7' },
  ];

  return (
    <div className="relative w-full h-80 flex items-end justify-center overflow-hidden">
      <div className="absolute bottom-0 w-36 h-8 bg-[#8bc34a]/10 blur-2xl rounded-full" />
      <div className="relative z-10 w-24 h-14 bg-[#a9723f] rounded-b-2xl rounded-t-md shadow-xl" />

      <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-2 rounded-full overflow-hidden" style={{ height: `${40 + stage * 12}px` }}>
        <div className="w-full h-full bg-gradient-to-t from-[#5c8a2e] to-[#8bc34a] animate-grow-stem" />
      </div>

      {leafConfigs.slice(0, leafCount).map((leaf, i) => (
        <div key={i} className={`absolute ${leaf.bottom} left-1/2 ${leaf.translate} animate-sprout`}>
          <div className={`${leaf.size} rounded-full ${leaf.rotate} animate-sway`} style={{ backgroundColor: leaf.color }} />
        </div>
      ))}

      {stage >= 5 && (
        <div className="absolute bottom-64 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#f2c14e] animate-breathe animate-glow animate-sprout" />
      )}

      {stage === 0 && (
        <p className="absolute bottom-24 text-xs text-[#a9b8a9] text-center px-6">
          Ask the AI about {plantName || 'a plant'} to watch it grow here.
        </p>
      )}
    </div>
  );
}

export default function Dashboard({ user }) {
  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [growthStage, setGrowthStage] = useState(0);
  const [activePlant, setActivePlant] = useState('');
  const fileInputRef = useRef(null);

  const handleSend = async () => {
    if (!query.trim() && !imageFile) return;
    const userMsg = { role: 'user', text: query.trim() || `Uploaded photo: ${imageFile?.name}` };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('query', query.trim());
      if (imageFile) formData.append('image', imageFile);

      const res = await fetch(`${API_BASE}/api/chat`, { method: 'POST', body: formData });
      const data = await res.json();

      setMessages((prev) => [...prev, { role: 'ai', text: data.message, guide: data, plant: data.plant }]);
      setActivePlant(data.plant);
      setGrowthStage((s) => Math.min(s + 1, 6));
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'ai', text: 'Could not reach the SproutSync AI service. Please make sure the backend is running.' }]);
    } finally {
      setQuery('');
      setImageFile(null);
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 grid lg:grid-cols-5 gap-6">
      {/* Left: Chat panel */}
      <div className="lg:col-span-3 bg-[#16241a] border border-[#1e2f22] rounded-2xl flex flex-col h-[calc(100vh-140px)]">
        <div className="px-5 py-4 border-b border-[#1e2f22] flex items-center gap-2">
          <Bot size={18} className="text-[#8bc34a]" />
          <span className="font-semibold text-sm">SproutSync AI Assistant</span>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {messages.length === 0 && (
            <p className="text-sm text-[#a9b8a9]">
              Hi {user?.name?.split(' ')[0] || 'there'}, tell me a plant name (like "tomato" or "rose") or attach a photo, and
              I'll map out soil, planting, watering, sunlight, and fertilizer steps for you.
            </p>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'ai' && (
                <span className="w-7 h-7 rounded-full bg-[#8bc34a]/15 flex items-center justify-center shrink-0">
                  <Bot size={14} className="text-[#8bc34a]" />
                </span>
              )}
              <div className={`max-w-[85%] ${msg.role === 'user' ? 'bg-[#8bc34a] text-[#0e1912]' : 'bg-[#0e1912] border border-[#1e2f22]'} rounded-2xl px-4 py-3`}>
                <p className="text-sm leading-relaxed">{msg.text}</p>
                {msg.guide && <GuideCard guide={msg.guide} />}
              </div>
              {msg.role === 'user' && (
                <span className="w-7 h-7 rounded-full bg-[#1e2f22] flex items-center justify-center shrink-0">
                  <User size={14} className="text-[#a9b8a9]" />
                </span>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-[#a9b8a9] text-sm">
              <Loader2 size={14} className="animate-spin" /> Growing your guide...
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[#1e2f22]">
          {imageFile && (
            <div className="flex items-center gap-2 mb-2 text-xs text-[#a9b8a9] bg-[#0e1912] w-fit px-3 py-1.5 rounded-full">
              <ImagePlus size={13} /> {imageFile.name}
              <button onClick={() => setImageFile(null)}><X size={13} /></button>
            </div>
          )}
          <div className="flex items-center gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-10 h-10 shrink-0 rounded-full bg-[#0e1912] border border-[#1e2f22] flex items-center justify-center hover:border-[#8bc34a]/50 transition-colors"
            >
              <ImagePlus size={16} className="text-[#a9b8a9]" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a plant name, e.g. tomato..."
              className="flex-1 bg-[#0e1912] border border-[#1e2f22] rounded-full px-4 py-2.5 text-sm focus:outline-none focus:border-[#8bc34a] transition-colors"
            />
            <button
              onClick={handleSend}
              disabled={loading}
              className="w-10 h-10 shrink-0 rounded-full bg-[#8bc34a] flex items-center justify-center hover:bg-[#9ccc65] transition-colors disabled:opacity-60"
            >
              <Send size={16} className="text-[#0e1912]" />
            </button>
          </div>
        </div>
      </div>

      {/* Right: Animated growth visual */}
      <div className="lg:col-span-2 bg-[#16241a] border border-[#1e2f22] rounded-2xl p-5 flex flex-col">
        <div className="flex items-center gap-2 mb-2">
          <Leaf size={16} className="text-[#8bc34a]" />
          <span className="font-semibold text-sm">
            {activePlant ? `${activePlant} Growth Preview` : 'Virtual Growth Preview'}
          </span>
        </div>
        <GrowthVisual stage={growthStage} plantName={activePlant} />
        <div className="mt-4 grid grid-cols-5 gap-2">
          {GUIDE_SECTIONS.map(({ key, label, icon: Icon, color }, i) => (
            <div
              key={key}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl border text-center transition-opacity ${
                growthStage > 0 ? 'border-[#1e2f22] opacity-100' : 'border-[#1e2f22] opacity-40'
              }`}
            >
              <Icon size={14} style={{ color }} />
              <span className="text-[10px] text-[#a9b8a9] leading-tight">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}