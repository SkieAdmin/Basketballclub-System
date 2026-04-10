import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    ArrowLeft,
    Search,
    TrendingUp,
    Shield
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import logo from "@/assets/images/team/logo2.png"

interface TeamStanding {
    id: number
    team_name: string
    team_logo: string
    played: number
    wins: number
    losses: number
    winPercentage: number
    points_for: number
    points_against: number
    differential: number
}

export default function StandingsPage() {
    const [standings, setStandings] = useState<TeamStanding[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")

    useEffect(() => {
        const fetchStandings = async () => {
            setLoading(true)
            try {
                const res = await fetch('/api/standings/')
                const data = await res.json()

                const formatted = data.map((s: any) => ({
                    ...s,
                    winPercentage: s.played > 0 ? Math.round((s.wins / s.played) * 100) : 0,
                    differential: s.points_for - s.points_against
                }))

                // Sort by Wins, then Differential
                formatted.sort((a: any, b: any) => b.wins - a.wins || b.differential - a.differential)
                setStandings(formatted)
            } catch (error) {
                console.error("Failed to fetch standings:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchStandings()
    }, [])

    const filteredStandings = standings.filter(s =>
        s.team_name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="min-h-screen bg-black text-white selection:bg-red-600 font-sans relative overflow-hidden flex flex-col">
            {/* Background elements */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-b from-black via-black/90 to-black/95" />
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-red-600/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-white/5 rounded-full blur-[120px]" />
            </div>

            {/* Header */}
            <div className="relative z-10 px-6 h-24 flex items-center justify-between max-w-6xl mx-auto w-full">
                <Link to="/" className="flex items-center gap-3 group">
                    <img src={logo} alt="Logo" className="w-9 h-9 group-hover:scale-105 transition-transform" />
                    <div className="flex flex-col">
                        <span className="text-lg font-black italic tracking-tighter leading-none whitespace-nowrap mb-1">SAN RIO</span>
                        <span className="text-[7px] uppercase tracking-[0.3em] text-red-500 font-bold leading-none">STANDINGS</span>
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
                            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600/10 border border-red-600/30 rounded-full text-[10px] font-black text-red-500 mb-6 tracking-[0.3em] uppercase"
                        >
                            <TrendingUp size={14} className="animate-pulse" />
                            League Progress
                        </motion.div>
                        <h1 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter mb-4">League Standings</h1>
                        <div className="flex items-center justify-center gap-6 mt-6">
                            <div className="flex flex-col items-center">
                                <span className="text-2xl font-black text-white">{standings.length}</span>
                                <span className="text-[8px] text-gray-500 font-black uppercase tracking-widest">Teams</span>
                            </div>
                            <div className="w-[1px] h-8 bg-white/10" />
                            <div className="flex flex-col items-center">
                                <span className="text-2xl font-black text-white">{standings.reduce((acc, s) => acc + s.played, 0)}</span>
                                <span className="text-[8px] text-gray-500 font-black uppercase tracking-widest">Games Played</span>
                            </div>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="max-w-xl mx-auto mb-16 relative group">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors z-10" size={20} />
                        <Input
                            type="text"
                            placeholder="Find a team..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-white/[0.03] border-white/10 rounded-[2rem] py-8 pl-16 pr-6 text-sm font-bold transition-all backdrop-blur-md text-white"
                        />
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <div className="w-12 h-12 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
                            <p className="text-gray-500 font-black uppercase tracking-[0.3em] italic text-xs">Loading Standings...</p>
                        </div>
                    ) : (
                        <div className="bg-white/[0.02] border border-white/5 rounded-[3rem] overflow-hidden backdrop-blur-md">
                            <div className="overflow-x-auto scrollbar-hide">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-white/5 bg-white/5">
                                            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-gray-500">Rank</th>
                                            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-gray-500">Team</th>
                                            <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-gray-500 text-center">GP</th>
                                            <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-gray-500 text-center">W</th>
                                            <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-gray-500 text-center">L</th>
                                            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-gray-500 text-center">DIFF</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5 text-[11px] font-bold">
                                        {filteredStandings.map((team, idx) => (
                                            <motion.tr
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: idx * 0.05 }}
                                                key={team.id}
                                                className="group hover:bg-white/5 transition-colors"
                                            >
                                                <td className="px-8 py-6">
                                                    <div className={`flex items-center justify-center font-black italic text-xl ${idx === 0 ? 'text-yellow-500' : idx === 1 ? 'text-gray-400' : idx === 2 ? 'text-orange-600' : idx === 3 ? 'text-red-500' : 'text-gray-800'}`}>
                                                        {idx + 1}
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 bg-black rounded-xl border border-white/5 p-2 flex items-center justify-center group-hover:border-red-500/30 transition-all">
                                                            {team.team_logo ? (
                                                                <img src={team.team_logo} alt="" className="w-full h-full object-contain" />
                                                            ) : (
                                                                <Shield size={20} className="text-gray-800" />
                                                            )}
                                                        </div>
                                                        <span className="text-lg font-black uppercase italic tracking-tighter truncate max-w-[200px]">{team.team_name}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-6 text-center text-gray-400">{team.played}</td>
                                                <td className="px-6 py-6 text-center text-white font-black">{team.wins}</td>
                                                <td className="px-6 py-6 text-center text-red-500">{team.losses}</td>

                                                <td className="px-8 py-6 text-center">
                                                    <span className={`px-3 py-1 rounded-full font-black ${team.differential > 0 ? 'bg-green-500/10 text-green-500' : team.differential < 0 ? 'bg-red-500/10 text-red-500' : 'bg-white/5 text-gray-500'}`}>
                                                        {team.differential > 0 ? `+${team.differential}` : team.differential}
                                                    </span>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </tbody>
                                </table>
                                {filteredStandings.length === 0 && (
                                    <div className="py-24 text-center">
                                        <TrendingUp size={48} className="mx-auto text-gray-800 mb-4 opacity-20" />
                                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-700 italic">No official standings released yet</p>
                                    </div>
                                )}
                            </div>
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
                        &copy; 2024 OFFICIAL LEAGUE STANDINGS. ALL RIGHTS RESERVED.
                    </div>
                </div>
            </footer>
        </div>
    )
}
