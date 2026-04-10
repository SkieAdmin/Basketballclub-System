import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    Trophy,
    ArrowLeft,
    Clock,
    MapPin,
    Calendar,
    Search
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import logo from "@/assets/images/team/logo2.png"

interface result {
    id: string
    title: string
    date: Date
    time: string
    venue: string
    game_type: string
    home_team_name: string
    away_team_name: string
    home_team_logo: string
    away_team_logo: string
    home_score: number
    away_score: number
}

export default function ScoreboardPage() {
    const [results, setResults] = useState<result[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")

    useEffect(() => {
        const fetchResults = async () => {
            setLoading(true)
            try {
                // Fetch Teams first to map logos
                const teamsRes = await fetch('/api/teams/')
                const teamsData = await teamsRes.json()

                // Fetch Schedules
                const res = await fetch('/api/schedules/')
                const data = await res.json()

                // Filter only games with scores (allow 0 as a valid score)
                const gamesWithScores = data.filter((s: any) =>
                    (s.home_score !== null && s.away_score !== null) &&
                    (s.home_score !== undefined && s.away_score !== undefined)
                ).map((s: any) => {
                    const homeTeam = teamsData.find((t: any) => t.id === s.home_team)
                    const awayTeam = teamsData.find((t: any) => t.id === s.away_team)

                    // If no FK names, try to parse from title (e.g. "Gators vs Bulldogs")
                    let titleHome = "Home Team"
                    let titleAway = "Away Team"
                    if (s.title.toLowerCase().includes(" vs ")) {
                        const parts = s.title.split(/ vs /i)
                        titleHome = parts[0]?.trim() || titleHome
                        titleAway = parts[1]?.trim() || titleAway
                    }

                    return {
                        id: s.id.toString(),
                        title: s.title,
                        date: new Date(s.date),
                        time: s.time.substring(0, 5),
                        venue: s.venue,
                        game_type: s.game_type,
                        home_team_name: homeTeam?.name || s.home_team_name || titleHome,
                        away_team_name: awayTeam?.name || s.away_team_name || titleAway,
                        home_team_logo: homeTeam?.logo || "",
                        away_team_logo: awayTeam?.logo || "",
                        home_score: s.home_score,
                        away_score: s.away_score
                    }
                })

                // Sort by date (most recent first)
                gamesWithScores.sort((a: any, b: any) => b.date.getTime() - a.date.getTime())
                setResults(gamesWithScores)
            } catch (error) {
                console.error("Failed to fetch results:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchResults()
    }, [])

    const filteredResults = results.filter(r =>
        r.home_team_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.away_team_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.title.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="min-h-screen bg-black text-white selection:bg-red-600 font-sans relative overflow-hidden flex flex-col">
            {/* Background elements */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-b from-black via-black/90 to-black/95" />
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-yellow-600/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-red-900/5 rounded-full blur-[120px]" />
            </div>

            {/* Header */}
            <div className="relative z-10 px-6 h-24 flex items-center justify-between max-w-6xl mx-auto w-full">
                <Link to="/" className="flex items-center gap-3 group">
                    <img src={logo} alt="Logo" className="w-9 h-9 group-hover:scale-105 transition-transform" />
                    <div className="flex flex-col">
                        <span className="text-lg font-black italic tracking-tighter leading-none whitespace-nowrap mb-1">SAN RIO</span>
                        <span className="text-[7px] uppercase tracking-[0.3em] text-red-500 font-bold leading-none">SCOREBOARD</span>
                    </div>
                </Link>
                <Button variant="ghost" className="text-gray-500 hover:text-white hover:bg-white/5 transition-all flex items-center gap-2 group p-0 px-4 h-10" asChild>
                    <Link to="/">
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-xs font-bold tracking-widest">BACK TO ARENA</span>
                    </Link>
                </Button>
            </div>

            <main className="relative z-10 flex-grow py-12 px-6">
                <div className="max-w-6xl mx-auto">
                    {/* Hero Title */}
                    <div className="mb-16 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-500/10 border border-yellow-500/30 rounded-full text-[10px] font-black text-yellow-500 mb-6 tracking-[0.3em] uppercase"
                        >
                            <Trophy size={14} className="animate-pulse" />
                            Final Results
                        </motion.div>
                        <h1 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter mb-4">Official Scoreboard</h1>
                        <p className="text-gray-500 max-w-2xl mx-auto font-medium text-lg italic">
                            Tracking every bucket, every block, and every victory across the San Rio Basketball Hub.
                        </p>
                    </div>

                    {/* Search Bar */}
                    <div className="max-w-xl mx-auto mb-16 relative group">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors z-10" size={20} />
                        <Input
                            type="text"
                            placeholder="Search by team name or match title..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-white/[0.03] border-white/10 rounded-[2rem] py-8 pl-16 pr-6 text-sm font-bold transition-all backdrop-blur-md text-white"
                        />
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <div className="w-12 h-12 border-4 border-yellow-500/20 border-t-yellow-500 rounded-full animate-spin" />
                            <p className="text-gray-500 font-black uppercase tracking-[0.3em] italic text-xs">Fetching Arena Statistics...</p>
                        </div>
                    ) : filteredResults.length > 0 ? (
                        <div className="grid gap-6">
                            {filteredResults.map((res, idx) => (
                                <motion.div
                                    initial={{ opacity: 0, x: idx % 2 === 0 ? -20 : 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    key={res.id}
                                    className="group relative bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 rounded-[3rem] p-8 md:p-12 transition-all flex flex-col md:flex-row items-center justify-between gap-12 overflow-hidden"
                                >
                                    {/* Decoration */}
                                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-yellow-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                                    {/* Home Team */}
                                    <div className="flex-1 flex flex-col md:flex-row items-center gap-8 text-center md:text-right w-full">
                                        <div className="order-2 md:order-1 flex flex-col">
                                            <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-2">Home</h3>
                                            <h2 className="text-xl md:text-2xl font-black uppercase italic tracking-tighter leading-none">{res.home_team_name}</h2>
                                        </div>
                                        <div className="order-1 md:order-2 w-24 h-24 bg-black rounded-3xl border border-white/5 p-4 flex items-center justify-center group-hover:border-yellow-500/30 transition-all shadow-2xl">
                                            {res.home_team_logo ? (
                                                <img src={res.home_team_logo} alt="" className="w-full h-full object-contain" />
                                            ) : (
                                                <div className="text-4xl font-black italic text-gray-800">{res.home_team_name[0]}</div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Score Section */}
                                    <div className="flex flex-col items-center gap-4 relative z-10 px-8 py-4 bg-white/[0.03] rounded-3xl border border-white/5 shadow-inner">
                                        <div className="flex items-center gap-6 md:gap-10">
                                            <span className={`text-4xl md:text-6xl font-black italic tracking-tighter ${res.home_score > res.away_score ? 'text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]' : 'text-gray-600'}`}>
                                                {res.home_score}
                                            </span>
                                            <div className="flex flex-col items-center gap-1">
                                                <div className="px-3 py-1 bg-red-600/10 border border-red-600/20 rounded-full">
                                                    <span className="text-[10px] font-black text-red-500 uppercase tracking-widest leading-none">Final</span>
                                                </div>
                                                <span className="text-xs font-black italic text-gray-800">VS</span>
                                            </div>
                                            <span className={`text-4xl md:text-6xl font-black italic tracking-tighter ${res.away_score > res.home_score ? 'text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]' : 'text-gray-600'}`}>
                                                {res.away_score}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Away Team */}
                                    <div className="flex-1 flex flex-col md:flex-row items-center gap-8 text-center md:text-left w-full">
                                        <div className="w-24 h-24 bg-black rounded-3xl border border-white/5 p-4 flex items-center justify-center group-hover:border-yellow-500/30 transition-all shadow-2xl">
                                            {res.away_team_logo ? (
                                                <img src={res.away_team_logo} alt="" className="w-full h-full object-contain" />
                                            ) : (
                                                <div className="text-4xl font-black italic text-gray-800">{res.away_team_name[0]}</div>
                                            )}
                                        </div>
                                        <div className="flex flex-col">
                                            <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-2">Away</h3>
                                            <h2 className="text-xl md:text-2xl font-black uppercase italic tracking-tighter leading-none">{res.away_team_name}</h2>
                                        </div>
                                    </div>

                                    {/* Details Overlay (visible on hover) */}
                                    <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform bg-gradient-to-t from-black to-transparent flex justify-center gap-8 items-center border-t border-white/5">
                                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                                            <Calendar size={12} className="text-red-500" />
                                            {format(res.date, 'MMM do, yyyy')}
                                        </div>
                                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                                            <Clock size={12} className="text-red-500" />
                                            {new Date(`2000-01-01T${res.time}`).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}
                                        </div>
                                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                                            <MapPin size={12} className="text-red-500" />
                                            {res.venue}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="py-32 text-center bg-white/[0.02] border border-dashed border-white/10 rounded-[3rem]">
                            <Trophy size={64} className="mx-auto text-gray-800 mb-6 opacity-20" />
                            <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-2">No Results Found</h3>
                            <p className="text-gray-600 font-bold uppercase tracking-[0.2em] text-[10px]">The arena is quiet. Stay tuned for upcoming battles.</p>
                        </div>
                    )}
                </div>
            </main>

            {/* Footer */}
            <footer className="py-20 px-6 border-t border-white/5 bg-black mt-20 relative z-10">
                <div className="max-w-6xl mx-auto flex flex-col items-center gap-8">
                    <div className="flex items-center gap-3">
                        <img src={logo} alt="San Rio Logo" className="w-12 h-12" />
                        <span className="text-3xl font-black tracking-tighter italic">San Rio</span>
                    </div>
                    <div className="text-[10px] text-gray-700 font-bold uppercase tracking-[0.4em]">
                        &copy; 2024 OFFICIAL LEAGUE SCOREBOARD. ALL RIGHTS RESERVED.
                    </div>
                </div>
            </footer>
        </div>
    )
}
