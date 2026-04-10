import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ChevronLeft,
    ChevronRight,
    Calendar as CalendarIcon,
    Clock,
    MapPin,
    Trophy,
    ArrowLeft
} from 'lucide-react'
import {
    format,
    addMonths,
    subMonths,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    isSameMonth,
    isSameDay,
    eachDayOfInterval
} from 'date-fns'
import { Link } from 'react-router-dom'
import { Button } from "@/components/ui/button"
import logo from "@/assets/images/team/logo2.png"

interface Game {
    id: string
    title: string
    date: Date
    time: string
    location: string
    type: string
    homeTeam?: { name: string, logo: string }
    awayTeam?: { name: string, logo: string }
    homeTeamName?: string
    awayTeamName?: string
    homeScore?: number | null
    awayScore?: number | null
}

export default function SchedulePage() {
    const [currentMonth, setCurrentMonth] = useState(new Date())
    const [selectedDate, setSelectedDate] = useState(new Date())
    const [games, setGames] = useState<Game[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true)
            try {
                // Fetch Teams first to map logos
                const teamsRes = await fetch('/api/teams/')
                const teamsData = await teamsRes.json()

                // Fetch Schedules
                const res = await fetch('/api/schedules/')
                const data = await res.json()

                setGames(data.map((s: any) => {
                    const homeTeam = teamsData.find((t: any) => t.id === s.home_team)
                    const awayTeam = teamsData.find((t: any) => t.id === s.away_team)

                    return {
                        id: s.id.toString(),
                        title: s.title,
                        date: new Date(s.date),
                        time: s.time.substring(0, 5),
                        location: s.venue,
                        type: s.game_type,
                        homeTeam: homeTeam ? { name: homeTeam.name, logo: homeTeam.logo } : undefined,
                        awayTeam: awayTeam ? { name: awayTeam.name, logo: awayTeam.logo } : undefined,
                        homeTeamName: s.home_team_name,
                        awayTeamName: s.away_team_name,
                        homeScore: s.home_score,
                        awayScore: s.away_score
                    }
                }))
            } catch (error) {
                console.error("Failed to fetch data:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1))
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1))

    const monthStart = startOfMonth(currentMonth)
    const monthEnd = endOfMonth(monthStart)
    const startDate = startOfWeek(monthStart)
    const endDate = endOfWeek(monthEnd)

    const calendarDays = eachDayOfInterval({
        start: startDate,
        end: endDate,
    })

    const gamesOnSelectedDate = games.filter(game =>
        isSameDay(game.date, selectedDate)
    )

    return (
        <div className="min-h-screen bg-black text-white selection:bg-red-600 font-sans relative overflow-hidden flex flex-col">
            {/* Background elements */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-b from-black via-black/90 to-black/95" />
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-red-600/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-red-900/5 rounded-full blur-[120px]" />
            </div>

            {/* Header */}
            <div className="relative z-10 px-6 h-24 flex items-center justify-between max-w-6xl mx-auto w-full">
                <Link to="/" className="flex items-center gap-3 group">
                    <img src={logo} alt="Logo" className="w-10 h-10 group-hover:scale-105 transition-transform" />
                    <span className="text-xl font-black italic tracking-tighter">San Rio</span>
                </Link>
                <Button variant="ghost" className="text-gray-500 hover:text-white hover:bg-white/5 transition-all flex items-center gap-2 group p-0 px-4 h-10" asChild>
                    <Link to="/">
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-xs font-bold tracking-widest">BACK TO ARENA</span>
                    </Link>
                </Button>
            </div>

            <main className="relative z-10 flex-grow py-12 px-6">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <div className="w-12 h-12 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
                        <p className="text-gray-500 font-black uppercase tracking-[0.3em] italic text-xs">Syncing Arena Data...</p>
                    </div>
                ) : (
                    <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12">

                        {/* Left Side: Calendar Control */}
                        <div className="lg:col-span-8">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white/[0.03] backdrop-blur-3xl border border-white/5 rounded-[2.5rem] p-8 md:p-12 shadow-2xl"
                            >
                                <div className="flex items-center justify-between mb-12">
                                    <div>
                                        <h1 className="text-3xl font-black uppercase italic tracking-tighter mb-2">Game Schedule</h1>
                                        <p className="text-gray-500 text-sm font-bold tracking-[0.2em] uppercase">{format(currentMonth, 'MMMM yyyy')}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="ghost"
                                            onClick={prevMonth}
                                            className="p-3 h-auto rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                                        >
                                            <ChevronLeft className="w-5 h-5" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            onClick={nextMonth}
                                            className="p-3 h-auto rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                                        >
                                            <ChevronRight className="w-5 h-5" />
                                        </Button>
                                    </div>
                                </div>

                                {/* Calendar Days Header */}
                                <div className="grid grid-cols-7 mb-4">
                                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                        <div key={day} className="text-center text-[10px] font-black uppercase tracking-[0.2em] text-gray-600 py-4">
                                            {day}
                                        </div>
                                    ))}
                                </div>

                                {/* Calendar Grid */}
                                <div className="grid grid-cols-7 gap-2">
                                    {calendarDays.map((day) => {
                                        const hasGame = games.some(g => isSameDay(g.date, day))
                                        const isSelected = isSameDay(day, selectedDate)
                                        const isCurrentMonth = isSameMonth(day, monthStart)

                                        return (
                                            <motion.button
                                                key={day.toString()}
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                onClick={() => setSelectedDate(day)}
                                                className={`
                                                relative aspect-square flex flex-col items-center justify-center rounded-2xl transition-all
                                                ${!isCurrentMonth ? 'opacity-20' : 'opacity-100'}
                                                ${isSelected ? 'bg-red-600 text-white shadow-[0_0_30px_rgba(220,38,38,0.4)]' : 'bg-white/[0.02] hover:bg-white/5 border border-white/5'}
                                            `}
                                            >
                                                <span className="text-sm font-black">{format(day, 'd')}</span>
                                                {hasGame && (
                                                    <div className={`absolute bottom-3 w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-red-500 animate-pulse'}`} />
                                                )}
                                            </motion.button>
                                        )
                                    })}
                                </div>
                            </motion.div>
                        </div>

                        {/* Right Side: Game Details */}
                        <div className="lg:col-span-4">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={selectedDate.toString()}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-6"
                                >
                                    <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
                                        <div className="flex items-center gap-3 mb-6">
                                            <CalendarIcon className="w-5 h-5 text-red-500" />
                                            <span className="text-xs font-black uppercase tracking-[0.2em]">{format(selectedDate, 'EEEE, MMMM do')}</span>
                                        </div>

                                        {gamesOnSelectedDate.length > 0 ? (
                                            gamesOnSelectedDate.map(game => (
                                                <div key={game.id} className="space-y-8">
                                                    <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                                                        <div className="flex items-center justify-between mb-6">
                                                            <span className="text-[10px] font-black uppercase tracking-[0.3em] px-3 py-1 bg-red-500/10 border border-red-500/20 text-red-500 rounded-full">
                                                                {game.type}
                                                            </span>
                                                            <div className="flex items-center gap-2 text-gray-500 text-[10px] font-black uppercase tracking-[0.2em]">
                                                                <Clock className="w-3 h-3" />
                                                                {new Date(`2000-01-01T${game.time}`).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}
                                                            </div>
                                                        </div>

                                                        <div className="mb-8">
                                                            {(['Tune up', 'League', 'Championship', 'Playoffs', 'pasingot', 'Tournament'].includes(game.type)) && (game.homeTeamName || game.awayTeamName) ? (
                                                                <div className="flex items-center justify-between gap-6">
                                                                    <div className="flex-1 flex flex-col items-center gap-3">
                                                                        <div className="w-16 h-16 bg-black rounded-2xl border border-white/5 flex items-center justify-center overflow-hidden">
                                                                            {game.homeTeam?.logo ? (
                                                                                <img src={game.homeTeam.logo} alt="" className="w-full h-full object-contain p-2" />
                                                                            ) : (
                                                                                <div className="text-gray-800 font-black text-xl italic">{game.homeTeamName ? game.homeTeamName[0] : 'T'}</div>
                                                                            )}
                                                                        </div>
                                                                        <h4 className="text-[10px] font-black uppercase tracking-tight text-center leading-tight h-8 flex items-center">{game.homeTeamName || 'TBD'}</h4>
                                                                    </div>

                                                                    <div className="flex flex-col items-center gap-1">
                                                                        <span className="text-[10px] italic font-black text-gray-700">VS</span>
                                                                    </div>

                                                                    <div className="flex-1 flex flex-col items-center gap-3">
                                                                        <div className="w-16 h-16 bg-black rounded-2xl border border-white/5 flex items-center justify-center overflow-hidden">
                                                                            {game.awayTeam?.logo ? (
                                                                                <img src={game.awayTeam.logo} alt="" className="w-full h-full object-contain p-2" />
                                                                            ) : (
                                                                                <div className="text-gray-800 font-black text-xl italic">{game.awayTeamName ? game.awayTeamName[0] : 'T'}</div>
                                                                            )}
                                                                        </div>
                                                                        <h4 className="text-[10px] font-black uppercase tracking-tight text-center leading-tight h-8 flex items-center">{game.awayTeamName || 'TBD'}</h4>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <h4 className="text-xl font-black uppercase tracking-tighter leading-tight text-center">{game.title}</h4>
                                                            )}

                                                            {/* Final Score Display */}
                                                            {(game.homeScore !== null && game.awayScore !== null && game.homeScore !== undefined && game.awayScore !== undefined) && (
                                                                <div className="mt-8 pt-6 border-t border-white/5 flex flex-col items-center gap-2">
                                                                    <span className="text-[8px] font-black text-red-500 uppercase tracking-[0.3em] bg-red-500/10 px-3 py-1 rounded-full">Final Result</span>
                                                                    <div className="flex items-center gap-6">
                                                                        <span className="text-4xl font-black italic text-white tracking-tighter">{game.homeScore}</span>
                                                                        <div className="w-px h-8 bg-white/10 rotate-[20deg]" />
                                                                        <span className="text-4xl font-black italic text-white tracking-tighter">{game.awayScore}</span>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="flex items-center gap-3 text-gray-500 border-t border-white/5 pt-4">
                                                            <MapPin className="w-4 h-4 flex-shrink-0" />
                                                            <p className="text-[10px] font-bold uppercase tracking-widest leading-relaxed">
                                                                {game.location}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="py-20 text-center space-y-4">
                                                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                                                    <Trophy className="w-6 h-6 text-gray-800" />
                                                </div>
                                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-700">No battles scheduled for this day</p>
                                            </div>
                                        )}
                                    </div>

                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>
                )}
            </main>

            {/* Footer */}
            <div className="relative z-10 p-10 flex flex-col items-center gap-6 mt-auto border-t border-white/5">
                <p className="text-[10px] text-gray-800 font-bold uppercase tracking-[0.4em]">&copy; 2026 San Rio Ball Club</p>
            </div>
        </div>
    )
}
