
import { useEffect, useMemo, useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from "recharts";
import {
  LayoutDashboard, ChartNoAxesCombined, ShieldCheck, Settings,
  Bell, RefreshCw, ArrowUpRight,
  AlertTriangle, Cloud, Server, Database, Zap, HardDrive,
  Sparkles, ChevronDown, CircleDollarSign, Activity
} from "lucide-react";

const API_URL = "http://127.0.0.1:3000/analyze";

const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value ?? 0);

const compactMoney = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value ?? 0);

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Could not load cost data");
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message || "Failed to connect to API");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const monthlyProjection = useMemo(() => {
    if (!data?.daily_trend?.length) return 0;
    const last = data.daily_trend[data.daily_trend.length - 1].cost;
    return last * 30;
  }, [data]);

  const serviceIcons = {
    EC2: Server,
    RDS: Database,
    S3: HardDrive,
    Lambda: Zap,
  };

  const serviceColors = {
    EC2: "#818cf8",
    RDS: "#35c6d5",
    S3: "#f5b955",
    Lambda: "#36c98f",
  };

  const serviceData = data?.service_breakdown ?? [];
  const anomalies = data?.anomalies ?? [];
  const waste = data?.waste_findings ?? [];

  const averageDailySpend = data?.daily_trend?.length
    ? data.total_spend / data.daily_trend.length
    : 0;

  const maxDailySpend = data?.daily_trend?.length
    ? Math.max(...data.daily_trend.map((d) => d.cost))
    : 0;

  const totalPotentialSavings = waste.reduce(
    (sum, item) => sum + item.total_cost * 0.35,
    0
  );

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-200">
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-[240px] border-r border-white/[0.06] bg-[#0d1424] lg:flex lg:flex-col">
        <div className="flex h-[76px] items-center gap-3 border-b border-white/[0.06] px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400 text-[#07140e]">
            <Cloud size={20} />
          </div>
          <div>
            <h1 className="text-[15px] font-bold tracking-wide text-white">CloudSpend</h1>
            <p className="text-[11px] text-slate-500">GUARD INTELLIGENCE</p>
          </div>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[1.6px] text-slate-600">
            Workspace
          </p>
          <nav className="space-y-1">
            <NavItem icon={LayoutDashboard} label="Overview" active />
            <NavItem icon={ChartNoAxesCombined} label="Cost Analytics" />
            <NavItem icon={AlertTriangle} label="Anomalies" count={anomalies.length} />
            <NavItem icon={ShieldCheck} label="Optimization" count={waste.length} />
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
            <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
              <Activity size={14} className="text-emerald-400" />
              Analyzer status
            </div>
            <div className="flex items-center gap-2 text-xs text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Connected to local API
            </div>
          </div>
          <div className="mt-4">
            <NavItem icon={Settings} label="Settings" />
          </div>
        </div>
      </aside>

      <main className="lg:ml-[240px]">
        <header className="sticky top-0 z-10 flex h-[76px] items-center justify-between border-b border-white/[0.06] bg-[#0b1120]/95 px-5 backdrop-blur-xl md:px-9">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              Workspace <span>/</span> <span className="text-slate-300">Overview</span>
            </div>
            <h2 className="mt-1 text-sm font-semibold text-white">Cloud Cost Intelligence</h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchData}
              className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs text-slate-300 transition hover:bg-white/[0.07]"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] text-slate-400 hover:bg-white/[0.05]">
              <Bell size={16} />
              {anomalies.length > 0 && (
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-amber-400" />
              )}
            </button>
            <div className="hidden h-8 w-8 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-300 sm:flex">
              CG
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] p-5 md:p-9">
          {error && (
            <div className="mb-6 rounded-xl border border-rose-500/20 bg-rose-500/[0.06] p-4 text-sm text-rose-300">
              {error}. Make sure the FastAPI backend is running at localhost:8000.
            </div>
          )}

          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-white">Overview</h1>
              <p className="mt-1 text-sm text-slate-500">
                Monitor spending, detect waste and optimize your cloud infrastructure.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 py-2 text-xs text-slate-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Demo account
              <ChevronDown size={14} />
            </div>
          </div>

          {loading && !data ? (
            <div className="rounded-xl border border-white/[0.06] p-12 text-center text-slate-400">
              Loading cost analytics...
            </div>
          ) : data ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                  title="Total Cloud Spend"
                  value={money(data.total_spend)}
                  icon={CircleDollarSign}
                  subtitle="Across 30 days"
                  color="emerald"
                />
                <MetricCard
                  title="Daily Average"
                  value={money(averageDailySpend)}
                  icon={Activity}
                  subtitle="Average daily spend"
                  color="blue"
                />
                <MetricCard
                  title="Month-end Projection"
                  value={money(monthlyProjection)}
                  icon={ChartNoAxesCombined}
                  subtitle="Latest daily cost × 30"
                  color="violet"
                />
                <MetricCard
                  title="Cost Anomalies"
                  value={anomalies.length}
                  icon={AlertTriangle}
                  subtitle="Detected spending irregularities"
                  color="amber"
                  alert={anomalies.length > 0}
                />
              </div>

              <div className="mt-5 grid gap-5 xl:grid-cols-3">
                <section className="panel xl:col-span-2">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="panel-title">Spending Trend</h3>
                      <p className="panel-subtitle">Daily cloud costs across all services</p>
                    </div>
                    <span className="rounded-md bg-white/[0.04] px-2.5 py-1 text-xs text-slate-400">
                      30 days
                    </span>
                  </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data.daily_trend}>
                        <defs>
                          <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#34d399" stopOpacity={0.22} />
                            <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#ffffff0b" vertical={false} />
                        <XAxis
                          dataKey="date"
                          tickFormatter={(v) => v.slice(5)}
                          stroke="#64748b"
                          tickLine={false}
                          axisLine={false}
                          tick={{ fontSize: 11 }}
                          interval={4}
                        />
                        <YAxis
                          stroke="#64748b"
                          tickLine={false}
                          axisLine={false}
                          tick={{ fontSize: 11 }}
                          tickFormatter={(v) => `$${v}`}
                          width={55}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "#111c30",
                            border: "1px solid #27344a",
                            borderRadius: 10,
                            color: "#fff",
                          }}
                          labelStyle={{ color: "#94a3b8" }}
                          formatter={(value) => [money(value), "Spend"]}
                        />
                        <Area
                          type="monotone"
                          dataKey="cost"
                          stroke="#34d399"
                          strokeWidth={2}
                          fill="url(#spendFill)"
                          activeDot={{ r: 4, fill: "#34d399" }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    Daily spending
                    <span className="ml-auto">Peak: {money(maxDailySpend)}</span>
                  </div>
                </section>

                <section className="panel">
                  <div className="mb-5">
                    <h3 className="panel-title">Service Breakdown</h3>
                    <p className="panel-subtitle">Spend by cloud service</p>
                  </div>
                  <div className="h-[245px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={serviceData} layout="vertical" margin={{ left: 0, right: 20 }}>
                        <CartesianGrid stroke="#ffffff0b" horizontal={false} />
                        <XAxis type="number" hide />
                        <YAxis
                          type="category"
                          dataKey="service"
                          stroke="#64748b"
                          axisLine={false}
                          tickLine={false}
                          width={60}
                          tick={{ fontSize: 12 }}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "#111c30",
                            border: "1px solid #27344a",
                            borderRadius: 10,
                          }}
                          formatter={(value) => [money(value), "Cost"]}
                        />
                        <Bar dataKey="cost" radius={[0, 5, 5, 0]} barSize={22}>
                          {serviceData.map((entry) => (
                            <Cell
                              key={entry.service}
                              fill={serviceColors[entry.service] || "#818cf8"}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-3 space-y-3">
                    {serviceData.map((service) => {
                      const Icon = serviceIcons[service.service] || Cloud;
                      const percent = (service.cost / data.total_spend) * 100;
                      return (
                        <div key={service.service}>
                          <div className="mb-1.5 flex items-center justify-between text-xs">
                            <span className="flex items-center gap-2 text-slate-300">
                              <Icon size={14} className="text-slate-500" />
                              {service.service}
                            </span>
                            <span className="text-slate-400">{money(service.cost)}</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${percent}%`,
                                background: serviceColors[service.service],
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>

              <div className="mt-5 grid gap-5 xl:grid-cols-2">
                <section className="panel">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h3 className="panel-title">Cost Anomalies</h3>
                      <p className="panel-subtitle">Unusual spending detected by analyzer</p>
                    </div>
                    <AlertTriangle size={18} className="text-amber-400" />
                  </div>
                  {anomalies.length ? (
                    <div className="space-y-3">
                      {anomalies.map((item) => (
                        <div
                          key={item.service}
                          className="rounded-xl border border-amber-400/15 bg-amber-400/[0.035] p-4"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-white">{item.service} spending spike</span>
                            <span className="rounded bg-rose-400/10 px-2 py-1 text-[10px] font-semibold text-rose-300">
                              {item.severity}
                            </span>
                          </div>
                          <div className="mt-3 grid grid-cols-2 gap-3">
                            <div>
                              <p className="text-[11px] text-slate-500">Current cost</p>
                              <p className="mt-1 text-lg font-semibold text-white">{money(item.current_cost)}</p>
                            </div>
                            <div>
                              <p className="text-[11px] text-slate-500">Increase</p>
                              <p className="mt-1 flex items-center gap-1 text-lg font-semibold text-rose-300">
                                <ArrowUpRight size={16} /> {item.increase_percent}%
                              </p>
                            </div>
                          </div>
                          <div className="mt-3 text-xs text-slate-400">
                            Baseline {money(item.baseline_cost)} · Additional {money(item.extra_cost)}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState text="No cost anomalies detected." />
                  )}
                </section>

                <section className="panel">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h3 className="panel-title">Optimization Opportunities</h3>
                      <p className="panel-subtitle">Resources flagged for utilization review</p>
                    </div>
                    <Sparkles size={18} className="text-emerald-400" />
                  </div>
                  {waste.length ? (
                    <div className="space-y-3">
                      {waste.map((item) => (
                        <div key={item.resource_id} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                          <div className="flex items-center justify-between gap-3">
                            <span className="font-mono text-sm text-white">{item.resource_id}</span>
                            <span className="text-xs text-amber-300">{item.average_cpu}% avg CPU</span>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-slate-400">
                            {item.recommendation}
                          </p>
                          <div className="mt-3 flex items-center justify-between border-t border-white/[0.05] pt-3">
                            <span className="text-xs text-slate-500">30-day resource cost</span>
                            <span className="text-sm font-semibold text-white">{money(item.total_cost)}</span>
                          </div>
                        </div>
                      ))}
                      <div className="rounded-lg bg-emerald-400/[0.06] p-3 text-xs text-emerald-300">
                        Estimated opportunity: {money(totalPotentialSavings)} if 35% of flagged spend is optimized.
                        <p className="mt-1 text-[10px] text-slate-500">Illustrative estimate only—not guaranteed savings.</p>
                      </div>
                    </div>
                  ) : (
                    <EmptyState text="No optimization findings." />
                  )}
                </section>
              </div>

              <section className="panel mt-5">
                <div className="mb-4">
                  <h3 className="panel-title">Service Cost Details</h3>
                  <p className="panel-subtitle">Full cost breakdown for the selected dataset</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[500px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.06] text-xs text-slate-500">
                        <th className="pb-3 font-medium">Service</th>
                        <th className="pb-3 font-medium">Total cost</th>
                        <th className="pb-3 font-medium">Spend share</th>
                        <th className="pb-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {serviceData.map((service) => {
                        const share = (service.cost / data.total_spend) * 100;
                        return (
                          <tr key={service.service} className="border-b border-white/[0.04] last:border-0">
                            <td className="py-4 font-medium text-slate-200">{service.service}</td>
                            <td className="py-4 text-slate-300">{money(service.cost)}</td>
                            <td className="py-4 text-slate-400">{share.toFixed(1)}%</td>
                            <td className="py-4">
                              <span className="rounded-md bg-emerald-400/[0.08] px-2 py-1 text-[11px] text-emerald-300">
                                Monitored
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : (
            <EmptyState text="No analysis data available." />
          )}

          <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.05] py-5 text-[11px] text-slate-600">
            <span>CloudSpend Guard Lite · Cost intelligence prototype</span>
            <span>Data source: simulated cloud usage</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon: Icon, label, active, count }) {
  return (
    <button
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${active
          ? "border border-emerald-400/10 bg-emerald-400/[0.08] text-emerald-300"
          : "text-slate-400 hover:bg-white/[0.035] hover:text-slate-200"
        }`}
    >
      <Icon size={17} />
      <span className="flex-1">{label}</span>
      {count > 0 && (
        <span className="rounded bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-slate-400">
          {count}
        </span>
      )}
    </button>
  );
}

function MetricCard({ title, value, icon: Icon, subtitle, color, alert }) {
  const styles = {
    emerald: "bg-emerald-400/[0.09] text-emerald-300",
    blue: "bg-sky-400/[0.09] text-sky-300",
    violet: "bg-violet-400/[0.09] text-violet-300",
    amber: "bg-amber-400/[0.09] text-amber-300",
  };

  return (
    <div className={`panel ${alert ? "border-amber-400/15" : ""}`}>
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium text-slate-500">{title}</p>
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${styles[color]}`}>
          <Icon size={16} />
        </div>
      </div>
      <div className="mt-3 text-2xl font-semibold tracking-tight text-white">{value}</div>
      <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}

function EmptyState({ text }) {
  return (
    <div className="flex min-h-[150px] items-center justify-center rounded-lg border border-dashed border-white/[0.08] text-sm text-slate-500">
      {text}
    </div>
  );
}

export default App;
