import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { ArrowLeft, Activity } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import logo from "@/assets/images/team/logo2.png"

export default function RosterPage() {
    const { teamId } = useParams<{ teamId: string }>()

    const [players, setPlayers] = useState<any[]>([])
    const [currentTeam, setCurrentTeam] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true)
            try {
                // Fetch Teams to get the logo for the current team
                const respT = await fetch('/api/teams/')
                const allTeams = await respT.json()
                const team = allTeams.find((t: any) => t.team_id === teamId)
                setCurrentTeam(team)

                // Fetch Players
                const respP = await fetch('/api/players/')
                const allPlayers = await respP.json()

                const formattedPlayers = allPlayers.map((p: any) => ({
                    id: p.id,
                    firstName: p.first_name,
                    lastName: p.last_name,
                    position: p.position,
                    number: p.number,
                    teamId: p.team_id_slug,
                    image: p.image || "",
                    isCaptain: p.is_captain || false
                }))

                const filtered = formattedPlayers.filter((p: any) => p.teamId === teamId)
                const sorted = filtered.sort((a: any, b: any) => {
                    if (a.isCaptain && !b.isCaptain) return -1;
                    if (!a.isCaptain && b.isCaptain) return 1;
                    return 0;
                });
                setPlayers(sorted)
            } catch (error) {
                console.error("Failed to fetch roster data:", error)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [teamId])

    const teamDisplayName = currentTeam ? currentTeam.name.toUpperCase() : (teamId?.toUpperCase().replace(/-/g, ' ') || 'GATORS')
    const displayLogo = currentTeam?.logo || logo

    return (
        <div className="min-h-screen bg-[#050505] text-white font-sans pb-24 selection:bg-red-600/30">
            {/* Header / Sub-Nav */}
            <div className="bg-[#0a0a0a]/80 backdrop-blur-2xl border-b border-white/5 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 md:gap-0 md:h-20">
                    {/* Left: Back Link */}
                    <div className="flex justify-start w-full md:w-auto">
                        <Link to="/" className="inline-flex items-center gap-2 group text-gray-400 hover:text-white transition-all md:bg-transparent px-3 py-1.5 md:p-0 rounded-lg bg-white/5">
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Back to Arena</span>
                        </Link>
                    </div>

                    {/* Center: Team Title */}
                    <div className="flex items-center justify-center gap-3 md:gap-4 md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2">
                        <div className="w-10 h-10 flex shrink-0 items-center justify-center p-1.5 bg-white/5 rounded-xl border border-white/10 shadow-2xl">
                            <img src={displayLogo} alt="Logo" className="w-full h-full object-contain" />
                        </div>
                        <h1 className="text-xl md:text-2xl font-black italic tracking-tighter uppercase whitespace-nowrap overflow-hidden text-ellipsis">
                            {teamDisplayName} <span className="text-gray-500">Roster</span>
                        </h1>
                    </div>

                    {/* Right: Empty for balance */}
                    <div className="hidden md:block w-32" />
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-6 pt-16">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32 gap-6">
                        <div className="relative w-16 h-16">
                            <div className="absolute inset-0 border-4 border-red-500/10 rounded-full" />
                            <div className="absolute inset-0 border-4 border-t-red-600 rounded-full animate-spin shadow-[0_0_15px_rgba(220,38,38,0.5)]" />
                        </div>
                        <p className="text-gray-500 font-black uppercase tracking-[0.4em] italic text-[10px] animate-pulse">Synchronizing Arena Intelligence...</p>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-16 gap-x-10"
                    >
                        {players.map((player, index) => (
                            <motion.div
                                key={player.id}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                                className={`flex flex-col group ${player.isCaptain ? 'col-span-1 md:col-span-2 lg:col-span-3 max-w-[22rem] mx-auto w-full pb-8 md:pb-12' : ''}`}
                            >
                                {/* Player Identity Block */}
                                <div className="flex items-start gap-4 mb-4 px-2">
                                    <span className="text-4xl font-black italic text-white/10 leading-none select-none">
                                        {player.number || "00"}
                                    </span>
                                    <div className="flex flex-col mt-0.5">
                                        <div className="flex items-center gap-2">
                                            <span className="text-gray-500 text-[8px] font-black uppercase tracking-[0.2em]">{player.firstName}</span>
                                            {player.isCaptain && (
                                                <span className="text-[7px] font-black uppercase tracking-widest bg-red-600/20 text-red-500 border border-red-500/20 px-1.5 py-0.5 rounded leading-none flex items-center h-auto">CAPTAIN</span>
                                            )}
                                        </div>
                                        <span className="text-xl md:text-2xl font-black uppercase tracking-tighter leading-none mt-1 group-hover:text-red-600 transition-colors">
                                            {player.lastName}
                                        </span>
                                        <span className="text-gray-600 text-[9px] font-bold uppercase tracking-[0.3em] mt-1.5 italic border-l border-white/10 pl-3">
                                            {player.position}
                                        </span>
                                    </div>
                                </div>

                                {/* Premium Player Card */}
                                <div className="relative w-full aspect-[4/5] bg-gradient-to-b from-[#1a0e0e] to-[#050505] rounded-[2rem] overflow-hidden mb-8 border border-white/5 group-hover:border-red-600/30 transition-all duration-500 shadow-[0_20px_40px_rgba(0,0,0,0.8)] card-reflection">
                                    {/* Ambient Background Elements */}
                                    <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-red-600/5 to-transparent" />
                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(185,28,28,0.08),transparent_80%)]" />

                                    <motion.img
                                        whileHover={{ scale: 1.05, y: -5 }}
                                        src={player.image}
                                        alt={`${player.firstName} ${player.lastName}`}
                                        className="w-full h-full object-contain object-bottom filter grayscale brightness-110 contrast-115 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-700 pointer-events-none"
                                    />

                                    {/* Subtle Shadow Overlay for Legibility */}
                                    <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black to-transparent opacity-60" />
                                </div>







                            </motion.div>
                        ))}

                        {players.length === 0 && (
                            <div className="col-span-full py-40 text-center">
                                <Activity className="w-12 h-12 text-gray-800 mx-auto mb-6 animate-pulse" />
                                <p className="text-gray-600 font-black uppercase tracking-[0.5em] italic text-xs">Awaiting Roster Deployment...</p>
                            </div>
                        )}
                    </motion.div>
                )}
            </div>
        </div>
    )
}
