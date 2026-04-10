import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import {
    Calendar as CalendarIcon,
    Clock,
    MapPin,
    Plus,
    Search,
    Trophy,
    Trash2,
    Edit2,
    Swords
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { format } from "date-fns"

interface Team {
    id: number
    team_id: string
    name: string
    logo: string
}

interface Tournament {
    id: number
    title: string
    date: string
    time: string
    venue: string
    home_team: number
    away_team: number
    home_team_name: string
    away_team_name: string
    game_type: string
    home_score?: number | null
    away_score?: number | null
}

export default function TournamentManagement() {
    const [tournaments, setTournaments] = useState<Tournament[]>([])
    const [teams, setTeams] = useState<Team[]>([])
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")

    const [editingTournament, setEditingTournament] = useState<Tournament | null>(null)
    const [isResultModalOpen, setIsResultModalOpen] = useState(false)
    const [selectedTournamentForResult, setSelectedTournamentForResult] = useState<Tournament | null>(null)
    const [resultForm, setResultForm] = useState({ home_score: '', away_score: '' })

    const [formData, setFormData] = useState({
        title: "Tournament Match",
        date: format(new Date(), 'yyyy-MM-dd'),
        time: "18:00:00",
        venue: "Main Arena",
        home_team: "",
        away_team: "",
        game_type: "Tune up"
    })

    const fetchTournaments = async () => {
        try {
            const res = await fetch('/api/schedules/')
            const data = await res.json()
            // Show any schedule that has team assignments (Tournament matches)
            setTournaments(data.filter((s: any) => s.home_team !== null))
        } catch (error) {
            console.error("Failed to fetch tournaments:", error)
        }
    }

    const fetchTeams = async () => {
        try {
            const res = await fetch('/api/teams/')
            const data = await res.json()
            setTeams(data)
        } catch (error) {
            console.error("Failed to fetch teams:", error)
        }
    }

    useEffect(() => {
        const loadData = async () => {
            setLoading(true)
            await Promise.all([fetchTournaments(), fetchTeams()])
            setLoading(false)
        }
        loadData()
    }, [])

    const handleEdit = (game: Tournament) => {
        setEditingTournament(game)
        setFormData({
            title: game.title,
            date: game.date,
            time: game.time,
            venue: game.venue,
            home_team: game.home_team?.toString() || "",
            away_team: game.away_team?.toString() || "",
            game_type: game.game_type
        })
        setIsModalOpen(true)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (formData.home_team && formData.away_team && formData.home_team === formData.away_team) {
            alert("Team 1 and Team 2 cannot be the same.")
            return
        }

        try {
            const token = localStorage.getItem('lsxb_token')
            const method = editingTournament ? 'PUT' : 'POST'
            const url = editingTournament
                ? `/api/schedules/${editingTournament.id}/`
                : '/api/schedules/'

            const res = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            })

            if (res.ok) {
                await fetchTournaments()
                setIsModalOpen(false)
                setEditingTournament(null)
                setFormData({
                    title: "Tournament Match",
                    date: format(new Date(), 'yyyy-MM-dd'),
                    time: "18:00:00",
                    venue: "Main Arena",
                    home_team: "",
                    away_team: "",
                    game_type: "Tune up"
                })
            } else {
                alert("Failed to save tournament game.")
            }
        } catch (error) {
            console.error("Save failed:", error)
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm("Remove this tournament game?")) return
        try {
            const token = localStorage.getItem('lsxb_token')
            const res = await fetch(`/api/schedules/${id}/`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
            if (res.ok) {
                setTournaments(tournaments.filter(t => t.id !== id))
            }
        } catch (error) {
            console.error("Delete failed:", error)
        }
    }

    const filteredTournaments = tournaments.filter(t =>
        t.home_team_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.away_team_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.venue?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-12 h-12 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
                <p className="text-gray-500 font-black uppercase tracking-[0.3em] italic text-xs">Loading Bracket Data...</p>
            </div>
        )
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter uppercase mb-2">Tournament Management</h1>
                    <p className="text-gray-500 text-sm font-medium">Set up matchups for the championship bracket.</p>
                </div>

                <Button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-red-600 hover:bg-red-700 text-white px-8 py-7 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 shadow-[0_0_40px_rgba(220,38,38,0.3)] transition-all active:scale-95 h-auto"
                >
                    <Plus size={18} />
                    New Tournament Game
                </Button>
            </div>

            {/* Search and Filters */}
            <div className="relative group max-w-md">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors z-10" size={18} />
                <Input
                    type="text"
                    placeholder="Search by team or venue..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-white/[0.03] border-white/10 rounded-2xl py-7 pl-16 pr-6 text-sm font-bold focus:border-red-500/50 transition-all font-bold text-white"
                />
            </div>

            {/* List View */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTournaments.map((game) => (
                    <motion.div
                        layout
                        key={game.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="group relative bg-[#0c0c0c] border border-white/5 rounded-[2rem] p-8 transition-all hover:border-red-500/30 overflow-hidden"
                    >
                        {/* Background Decoration */}
                        <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:opacity-10 transition-opacity pointer-events-none">
                            <Trophy size={80} />
                        </div>

                        <div className="flex items-center justify-between mb-8 relative z-10">
                            <div className="px-4 py-1.5 bg-red-600/10 border border-red-500/20 rounded-full">
                                <span className="text-[10px] font-black uppercase tracking-widest text-red-500">{game.game_type}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => handleEdit(game)}
                                    className="p-2 text-gray-700 hover:text-white transition-colors"
                                >
                                    <Edit2 size={16} />
                                </button>
                                <button
                                    onClick={() => handleDelete(game.id)}
                                    className="p-2 text-gray-700 hover:text-red-500 transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setSelectedTournamentForResult(game)
                                        setResultForm({
                                            home_score: game.home_score?.toString() || '',
                                            away_score: game.away_score?.toString() || ''
                                        })
                                        setIsResultModalOpen(true)
                                    }}
                                    className="px-3 py-1.5 h-auto bg-yellow-500 hover:bg-yellow-400 text-black border-none rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(234,179,8,0.3)]"
                                >
                                    <Trophy size={12} />
                                    Result
                                </Button>
                            </div>
                        </div>

                        <div className="flex items-center justify-between gap-6 mb-8">
                            <div className="flex-1 flex flex-col items-center gap-3">
                                <div className="w-16 h-16 bg-black rounded-2xl border border-white/5 flex items-center justify-center overflow-hidden">
                                    {teams.find(t => t.id === game.home_team)?.logo ? (
                                        <img src={teams.find(t => t.id === game.home_team)?.logo} alt="" className="w-full h-full object-contain p-2" />
                                    ) : (
                                        <div className="text-gray-800 font-black text-xl italic">{game.home_team_name?.[0]}</div>
                                    )}
                                </div>
                                <div className="text-center">
                                    <h4 className="text-sm font-black uppercase tracking-widest mb-1">{game.home_team_name}</h4>
                                    <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Home</span>
                                </div>
                            </div>

                            <div className="flex flex-col items-center gap-2">
                                <div className="p-3 bg-white/5 rounded-xl">
                                    <Swords size={20} className="text-red-500" />
                                </div>
                                <span className="text-xs italic font-black text-gray-700">VS</span>
                            </div>

                            <div className="flex-1 flex flex-col items-center gap-3">
                                <div className="w-16 h-16 bg-black rounded-2xl border border-white/5 flex items-center justify-center overflow-hidden">
                                    {teams.find(t => t.id === game.away_team)?.logo ? (
                                        <img src={teams.find(t => t.id === game.away_team)?.logo} alt="" className="w-full h-full object-contain p-2" />
                                    ) : (
                                        <div className="text-gray-800 font-black text-xl italic">{game.away_team_name?.[0]}</div>
                                    )}
                                </div>
                                <div className="text-center">
                                    <h4 className="text-sm font-black uppercase tracking-widest mb-1">{game.away_team_name}</h4>
                                    <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Away</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3 border-t border-white/5 pt-6 mt-6">
                            <div className="flex items-center gap-3 text-gray-400">
                                <CalendarIcon size={14} className="text-red-500" />
                                <span className="text-[10px] font-bold uppercase tracking-widest">{format(new Date(game.date), 'EEEE, MMM do, yyyy')}</span>
                            </div>
                            <div className="flex items-center gap-3 text-gray-400">
                                <Clock size={14} className="text-red-500" />
                                <span className="text-[10px] font-bold uppercase tracking-widest">
                                    {new Date(`2000-01-01T${game.time}`).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}
                                </span>
                            </div>
                            <div className="flex items-center gap-3 text-gray-400">
                                <MapPin size={14} className="text-red-500" />
                                <span className="text-[10px] font-bold uppercase tracking-widest truncate">{game.venue}</span>
                            </div>

                            {(game.home_score !== null && game.away_score !== null && game.home_score !== undefined && game.away_score !== undefined) && (
                                <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-center gap-4">
                                    <div className="text-center">
                                        <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest mb-1">Final Score</p>
                                        <div className="flex items-center gap-3">
                                            <span className="text-2xl font-black italic text-white">{game.home_score}</span>
                                            <span className="text-[10px] font-black text-red-500 opacity-50">VS</span>
                                            <span className="text-2xl font-black italic text-white">{game.away_score}</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                ))}

                {filteredTournaments.length === 0 && (
                    <div className="col-span-full py-32 text-center bg-white/[0.02] border border-dashed border-white/10 rounded-[3rem]">
                        <Trophy size={48} className="mx-auto text-gray-800 mb-4" />
                        <p className="text-[11px] font-black uppercase tracking-[0.3em] text-gray-700">No tournament matches configured</p>
                    </div>
                )}
            </div>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-xl bg-[#0c0c0c] border-white/10 rounded-[3rem] p-10 overflow-hidden shadow-2xl">
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-red-600 to-red-900" />

                    <DialogHeader className="mb-6">
                        <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter">
                            {editingTournament ? 'Edit Tournament Match' : 'Set Tournament Match'}
                        </DialogTitle>
                        <p className="text-gray-500 text-[10px] font-bold uppercase tracking-[0.2em] mt-1">Configure Bracket Play</p>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="grid grid-cols-2 gap-6 relative">
                            <div className="space-y-4">
                                <div className="flex justify-center">
                                    <div className="w-24 h-24 bg-white/[0.02] border border-white/10 rounded-2xl flex items-center justify-center overflow-hidden">
                                        {formData.home_team ? (
                                            <img src={teams.find(t => t.id.toString() === formData.home_team)?.logo} alt="Home Logo" className="w-full h-full object-contain p-3" />
                                        ) : (
                                            <Trophy size={32} className="text-gray-800" />
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2 text-red-500">Home Team</Label>
                                    <select
                                        value={formData.home_team}
                                        onChange={e => setFormData({ ...formData, home_team: e.target.value })}
                                        required
                                        className="w-full bg-[#0c0c0c] border border-white/10 rounded-2xl py-5 px-6 text-sm font-black uppercase tracking-widest focus:border-red-500/50 transition-all appearance-none cursor-pointer text-white outline-none"
                                    >
                                        <option value="">Select Team</option>
                                        {teams.map(team => (
                                            <option key={team.id} value={team.id}>{team.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="absolute left-1/2 bottom-8 -translate-x-1/2 z-10 p-2 bg-black border border-white/10 rounded-lg">
                                <span className="text-[10px] font-black italic text-gray-600">VS</span>
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-center">
                                    <div className="w-24 h-24 bg-white/[0.02] border border-white/10 rounded-2xl flex items-center justify-center overflow-hidden">
                                        {formData.away_team ? (
                                            <img src={teams.find(t => t.id.toString() === formData.away_team)?.logo} alt="Away Logo" className="w-full h-full object-contain p-3" />
                                        ) : (
                                            <Trophy size={32} className="text-gray-800" />
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Away Team</Label>
                                    <select
                                        value={formData.away_team}
                                        onChange={e => setFormData({ ...formData, away_team: e.target.value })}
                                        required
                                        className="w-full bg-[#0c0c0c] border border-white/10 rounded-2xl py-5 px-6 text-sm font-black uppercase tracking-widest focus:border-red-500/50 transition-all appearance-none cursor-pointer text-white outline-none"
                                    >
                                        <option value="">Select Team</option>
                                        {teams.map(team => (
                                            <option key={team.id} value={team.id}>{team.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Match Date</Label>
                                <Input
                                    type="date"
                                    value={formData.date}
                                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                                    required
                                    className="bg-white/[0.02] border-white/10 rounded-2xl py-7 px-6 text-sm font-bold transition-all [color-scheme:dark] text-white"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Match Time</Label>
                                <Input
                                    type="time"
                                    value={formData.time}
                                    onChange={e => setFormData({ ...formData, time: e.target.value })}
                                    required
                                    className="bg-white/[0.02] border-white/10 rounded-2xl py-7 px-6 text-sm font-bold transition-all [color-scheme:dark] text-white"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Match Venue</Label>
                                <Input
                                    type="text"
                                    placeholder="e.g. San Rio Central Stadium"
                                    value={formData.venue}
                                    onChange={e => setFormData({ ...formData, venue: e.target.value })}
                                    required
                                    className="bg-white/[0.02] border-white/10 rounded-2xl py-7 px-6 text-sm font-bold transition-all text-white"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Category</Label>
                                <select
                                    value={formData.game_type}
                                    onChange={e => setFormData({ ...formData, game_type: e.target.value })}
                                    className="w-full bg-[#0c0c0c] border border-white/10 rounded-2xl py-5 px-6 text-sm font-black uppercase tracking-widest focus:border-red-500/50 transition-all appearance-none cursor-pointer text-white outline-none"
                                >
                                    <option value="Tune up">Tune up</option>
                                    <option value="League">League</option>
                                    <option value="Championship">Championship</option>
                                    <option value="Playoffs">Playoffs</option>
                                </select>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="w-full bg-red-600 hover:bg-red-700 text-white py-8 h-auto rounded-3xl font-black text-xs uppercase tracking-[0.4em] shadow-[0_0_40px_rgba(220,38,38,0.3)] transition-all active:scale-95 mt-4"
                        >
                            {editingTournament ? 'Update Tune-up Match' : 'Confirm Tune-up Match'}
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>
            <Dialog open={isResultModalOpen} onOpenChange={setIsResultModalOpen}>
                <DialogContent className="max-w-md bg-[#0c0c0c] border-white/10 rounded-[3rem] p-10 overflow-hidden shadow-2xl">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-500 to-yellow-900" />

                    <DialogHeader className="mb-6">
                        <DialogTitle className="text-2xl font-black uppercase italic tracking-tight">Post Result</DialogTitle>
                        <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mt-1">{selectedTournamentForResult?.title}</p>
                    </DialogHeader>

                    {selectedTournamentForResult && (
                        <form onSubmit={async (e) => {
                            e.preventDefault()
                            try {
                                const token = localStorage.getItem('lsxb_token')
                                const res = await fetch(`/api/schedules/${selectedTournamentForResult.id}/`, {
                                    method: 'PATCH',
                                    headers: {
                                        'Content-Type': 'application/json',
                                        'Authorization': `Bearer ${token}`
                                    },
                                    body: JSON.stringify({
                                        home_score: resultForm.home_score === '' ? null : parseInt(resultForm.home_score),
                                        away_score: resultForm.away_score === '' ? null : parseInt(resultForm.away_score)
                                    })
                                })

                                if (res.ok) {
                                    await fetchTournaments()
                                    setIsResultModalOpen(false)
                                } else {
                                    alert("Failed to save result. Please ensure you are logged in.")
                                }
                            } catch (error) {
                                console.error("Result save failed:", error)
                                alert("Connection error.")
                            }
                        }} className="space-y-8">
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-4 text-center">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 truncate px-2 block">{selectedTournamentForResult.home_team_name || 'Home Team'}</Label>
                                    <Input
                                        type="number"
                                        value={resultForm.home_score}
                                        onChange={e => setResultForm({ ...resultForm, home_score: e.target.value })}
                                        className="bg-white/[0.02] border-white/10 rounded-2xl h-24 text-center text-5xl font-black italic focus:border-yellow-500/50 transition-all p-0 text-white"
                                        placeholder="0"
                                    />
                                </div>
                                <div className="space-y-4 text-center">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 truncate px-2 block">{selectedTournamentForResult.away_team_name || 'Away Team'}</Label>
                                    <Input
                                        type="number"
                                        value={resultForm.away_score}
                                        onChange={e => setResultForm({ ...resultForm, away_score: e.target.value })}
                                        className="bg-white/[0.02] border-white/10 rounded-2xl h-24 text-center text-5xl font-black italic focus:border-yellow-500/50 transition-all p-0 text-white"
                                        placeholder="0"
                                    />
                                </div>
                            </div>

                            <Button
                                type="submit"
                                className="w-full bg-yellow-500 hover:bg-yellow-400 text-black py-8 h-auto rounded-2xl font-black text-xs uppercase tracking-[0.3em] shadow-[0_0_40px_rgba(234,179,8,0.2)] transition-all active:scale-95"
                            >
                                Save Final Score
                            </Button>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
