import { MessageSquareText, Users2, ListChecks, Sparkles, Building2, Leaf, GraduationCap, Flower2 } from 'lucide-react';

function GrowthSignature() {
  return (
    <div className="relative w-full h-[420px] flex items-end justify-center">
      <div className="absolute bottom-0 w-40 h-10 bg-[#8bc34a]/10 blur-2xl rounded-full" />

      {/* Pot */}
      <div className="relative z-10 w-28 h-16 bg-[#a9723f] rounded-b-2xl rounded-t-md shadow-xl" />

      {/* Stem */}
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 w-2 h-64 overflow-hidden">
        <div className="w-full bg-gradient-to-t from-[#5c8a2e] to-[#8bc34a] animate-grow-stem rounded-full" />
      </div>

      {/* Leaves */}
      <div className="absolute bottom-32 left-1/2 -translate-x-[46px] animate-sprout" style={{ animationDelay: '0.5s' }}>
        <div className="w-16 h-9 bg-[#8bc34a] rounded-full rotate-[-25deg] animate-sway" />
      </div>
      <div className="absolute bottom-48 left-1/2 translate-x-[16px] animate-sprout" style={{ animationDelay: '0.9s' }}>
        <div className="w-20 h-10 bg-[#7cb342] rounded-full rotate-[20deg] animate-sway" />
      </div>
      <div className="absolute bottom-64 left-1/2 -translate-x-[30px] animate-sprout" style={{ animationDelay: '1.3s' }}>
        <div className="w-14 h-8 bg-[#9ccc65] rounded-full rotate-[-15deg] animate-sway" />
      </div>

      {/* Bud / bloom */}
      <div
        className="absolute bottom-[19rem] left-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-[#f2c14e] animate-breathe animate-glow animate-sprout"
        style={{ animationDelay: '1.7s' }}
      />
    </div>
  );
}

export default function Home({ onGetStarted }) {
  const features = [
    { icon: MessageSquareText, title: 'AI Plant Companion', desc: 'Describe or photograph any plant and get an instant, structured growing plan.', color: '#8bc34a' },
    { icon: Users2, title: 'Community Green Clubs', desc: 'Connect with housing society clubs and swap tips with fellow urban growers.', color: '#4fb0c6' },
    { icon: ListChecks, title: 'Step-by-Step Guidance', desc: 'Soil, planting, watering, sunlight, and feeding, laid out in the right order.', color: '#f2c14e' },
    { icon: Sparkles, title: 'Built for Beginners', desc: 'No jargon. Just clear, actionable guidance for your very first sprout.', color: '#a9723f' },
  ];

  const audiences = [
    { icon: Building2, label: 'Urban Gardeners' },
    { icon: Flower2, label: 'Plant Enthusiasts' },
    { icon: Users2, label: 'Housing Society Green-Clubs' },
    { icon: GraduationCap, label: 'Beginners' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-24 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <span className="inline-flex items-center gap-2 font-mono-label text-xs uppercase tracking-widest text-[#8bc34a] bg-[#8bc34a]/10 px-3 py-1 rounded-full">
            <Leaf size={13} /> Community-powered horticulture
          </span>
          <h1 className="font-display text-5xl md:text-6xl font-semibold mt-6 leading-[1.05]">
            Rooted in Community,<br />
            <span className="text-[#8bc34a]">Grown with AI.</span>
          </h1>
          <p className="mt-6 text-[#a9b8a9] text-lg max-w-md">
            SproutSync pairs an AI gardening assistant with a living community of urban growers, so every balcony,
            terrace, and green-club gets guidance that actually sprouts results.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <button
              onClick={onGetStarted}
              className="px-7 py-3 rounded-full bg-[#8bc34a] text-[#0e1912] font-semibold hover:bg-[#9ccc65] transition-colors"
            >
              Start Growing
            </button>
            <a
              href="#features"
              className="px-7 py-3 rounded-full border border-[#1e2f22] text-[#f1efe5] font-medium hover:border-[#8bc34a]/50 transition-colors"
            >
              See how it works
            </a>
          </div>
        </div>
        <GrowthSignature />
      </section>

      {/* Audience */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="flex flex-wrap gap-3 justify-center">
          {audiences.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#16241a] border border-[#1e2f22] text-sm text-[#a9b8a9]">
              <Icon size={15} className="text-[#8bc34a]" />
              {label}
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-7xl mx-auto px-6 pb-28">
        <h2 className="font-display text-3xl font-semibold text-center mb-12">Everything your garden needs, in sync</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map(({ icon: Icon, title, desc, color }) => (
            <div
              key={title}
              className="p-6 rounded-2xl bg-[#16241a] border border-[#1e2f22] hover:border-[#8bc34a]/40 transition-colors"
            >
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: `${color}22` }}>
                <Icon size={20} style={{ color }} />
              </div>
              <h3 className="font-semibold mb-2">{title}</h3>
              <p className="text-sm text-[#a9b8a9] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-[#1e2f22] py-8 text-center text-sm text-[#a9b8a9]">
        SproutSync &middot; Rooted in Community, Grown with AI.
      </footer>
    </div>
  );
}