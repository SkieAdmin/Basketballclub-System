import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import {
    Plus,
    Search,
    Trash2,
    Edit2,
    TrendingUp,
    Shield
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

interface Team {
    id: number
    name: string
    logo: string
}

interface Standing {
    id: number
    team: number
    team_name: string
    team_logo: string
    played: number
    wins: number
    losses: number
    points_for: number
    points_against: number
    updated_at: string
}

export default function StandingsManagement() {
    const [standings, setStandings] = useState<Standing[]>([])
    const [teams, setTeams] = useState<Team[]>([])
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [editingStanding, setEditingStanding] = useState<Standing | null>(null)

    const [formData, setFormData] = useState({
        team: "",
        played: "0",
        wins: "0",
        losses: "0",
        points_for: "0",
        points_against: "0"
    })

    const fetchStandings = async () => {
        try {
            const res = await fetch('/api/standings/')
            const data = await res.json()
            setStandings(data)
        } catch (error) {
            console.error("Failed to fetch standings:", error)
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
            await Promise.all([fetchStandings(), fetchTeams()])
            setLoading(false)
        }
        loadData()
    }, [])

    const handleEdit = (standing: Standing) => {
        setEditingStanding(standing)
        setFormData({
            team: standing.team.toString(),
            played: standing.played.toString(),
            wins: standing.wins.toString(),
            losses: standing.losses.toString(),
            points_for: standing.points_for.toString(),
            points_against: standing.points_against.toString()
        })
        setIsModalOpen(true)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const token = localStorage.getItem('lsxb_token')
            const method = editingStanding ? 'PUT' : 'POST'
            const url = editingStanding
                ? `/api/standings/${editingStanding.id}/`
                : '/api/standings/'

            const res = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    team: parseInt(formData.team),
                    played: parseInt(formData.played),
                    wins: parseInt(formData.wins),
                    losses: parseInt(formData.losses),
                    points_for: parseInt(formData.points_for),
                    points_against: parseInt(formData.points_against)
                })
            })

            if (res.ok) {
                await fetchStandings()
                setIsModalOpen(false)
                setEditingStanding(null)
                setFormData({
                    team: "",
                    played: "0",
                    wins: "0",
                    losses: "0",
                    points_for: "0",
                    points_against: "0"
                })
            } else {
                alert("Failed to save standings. Ensure team is unique or check token.")
            }
        } catch (error) {
            console.error("Save failed:", error)
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm("Permanently delete this team's standing record?")) return
        try {
            const token = localStorage.getItem('lsxb_token')
            const res = await fetch(`/api/standings/${id}/`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
            if (res.ok) {
                setStandings(standings.filter(s => s.id !== id))
            }
        } catch (error) {
            console.error("Delete failed:", error)
        }
    }

    const filteredStandings = standings.filter(s =>
        s.team_name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-12 h-12 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
                <p className="text-gray-500 font-black uppercase tracking-[0.3em] italic text-xs">Loading Arena Standings...</p>
            </div>
        )
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter uppercase mb-2">Standings Management</h1>
                    <p className="text-gray-500 text-sm font-medium">Manually update team rankings and statistics.</p>
                </div>

                <Button
                    onClick={() => {
                        setEditingStanding(null)
                        setFormData({ team: "", played: "0", wins: "0", losses: "0", points_for: "0", points_against: "0" })
                        setIsModalOpen(true)
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white px-8 py-7 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 shadow-[0_0_40px_rgba(220,38,38,0.3)] transition-all active:scale-95 h-auto"
                >
                    <Plus size={18} />
                    Add Team Standing
                </Button>
            </div>

            <div className="relative group max-w-sm">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors z-10" size={18} />
                <Input
                    type="text"
                    placeholder="Filter by team..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-white/[0.03] border-white/10 rounded-2xl py-7 pl-16 pr-6 text-sm font-bold focus:border-red-500/50 transition-all font-bold text-white uppercase tracking-widest"
                />
            </div>

            <div className="bg-[#0c0c0c] border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl">
                <div className="overflow-x-auto custom-scrollbar">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/[0.02]">
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-gray-600">Team</th>
                                <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-gray-600 text-center">GP</th>
                                <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-gray-600 text-center text-green-500">Wins</th>
                                <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-gray-600 text-center text-red-500">Losses</th>
                                <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-gray-600 text-center">PF / DIFF</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-gray-600 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredStandings.map((s, idx) => (
                                <motion.tr
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    key={s.id}
                                    className="group hover:bg-white/[0.02] transition-colors"
                                >
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-black rounded-xl border border-white/5 p-2 flex items-center justify-center group-hover:border-red-500/30 transition-all">
                                                {s.team_logo ? (
                                                    <img src={s.team_logo} alt="" className="w-full h-full object-contain" />
                                                ) : (
                                                    <Shield size={18} className="text-gray-800" />
                                                )}
                                            </div>
                                            <span className="text-lg font-black uppercase italic tracking-tighter truncate max-w-[200px] text-white">
                                                {s.team_name}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6 text-center text-gray-400 font-bold">{s.played}</td>
                                    <td className="px-6 py-6 text-center text-white font-black text-lg">{s.wins}</td>
                                    <td className="px-6 py-6 text-center text-red-500 font-black text-lg">{s.losses}</td>
                                    <td className="px-6 py-6 text-center">
                                        <div className="flex flex-col items-center">
                                            <span className="text-xs font-black text-white">{s.points_for}</span>
                                            <span className="text-[8px] text-gray-600 font-black uppercase tracking-widest">DIFF: {s.points_for - s.points_against}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => handleEdit(s)}
                                                className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white transition-all active:scale-90"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(s.id)}
                                                className="p-3 bg-red-500/5 hover:bg-red-500/20 rounded-xl text-red-500 transition-all active:scale-90"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredStandings.length === 0 && (
                        <div className="py-24 text-center">
                            <TrendingUp size={48} className="mx-auto text-gray-800 mb-4 opacity-20" />
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-700 italic">No standing data available</p>
                        </div>
                    )}
                </div>
            </div>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-xl bg-black border-white/10 rounded-[3rem] p-10 overflow-hidden shadow-2xl">
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-red-600 to-red-900" />

                    <DialogHeader className="mb-10 text-center">
                        <DialogTitle className="text-4xl font-black italic uppercase tracking-tighter">
                            {editingStanding ? 'Update Standing' : 'Record New Standing'}
                        </DialogTitle>
                        <div className="w-16 h-1 bg-red-600 mx-auto mt-3 rounded-full" />
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Assigned Team</Label>
                            <select
                                value={formData.team}
                                onChange={e => setFormData({ ...formData, team: e.target.value })}
                                required
                                disabled={!!editingStanding}
                                className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-6 px-8 text-sm font-black uppercase tracking-widest focus:border-red-500 transition-all appearance-none cursor-pointer text-white outline-none disabled:opacity-50"
                            >
                                <option value="">CHOOSE ARENA TEAM</option>
                                {teams.map(team => (
                                    <option key={team.id} value={team.id}>{team.name.toUpperCase()}</option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Played</Label>
                                <Input
                                    type="number"
                                    value={formData.played}
                                    onChange={e => setFormData({ ...formData, played: e.target.value })}
                                    className="bg-white/[0.03] border-white/10 rounded-2xl py-8 px-6 text-center text-2xl font-black italic text-white"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-green-500 ml-2">Wins</Label>
                                <Input
                                    type="number"
                                    value={formData.wins}
                                    onChange={e => setFormData({ ...formData, wins: e.target.value })}
                                    className="bg-white/[0.03] border-white/10 rounded-2xl py-8 px-6 text-center text-2xl font-black italic text-green-500 border-green-500/20"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-red-500 ml-2">Losses</Label>
                                <Input
                                    type="number"
                                    value={formData.losses}
                                    onChange={e => setFormData({ ...formData, losses: e.target.value })}
                                    className="bg-white/[0.03] border-white/10 rounded-2xl py-8 px-6 text-center text-2xl font-black italic text-red-500 border-red-500/20"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-6">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Points For (PF)</Label>
                                <Input
                                    type="number"
                                    value={formData.points_for}
                                    onChange={e => setFormData({ ...formData, points_for: e.target.value })}
                                    className="bg-white/[0.03] border-white/10 rounded-2xl py-8 px-6 text-center text-xl font-black text-white"
                                />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="w-full bg-red-600 hover:bg-red-700 text-white py-10 h-auto rounded-[2rem] font-black text-xs uppercase tracking-[0.4em] shadow-[0_20px_40px_rgba(220,38,38,0.3)] transition-all active:scale-95 mt-4"
                        >
                            {editingStanding ? 'Confirm Arena Update' : 'Initialize Standing Data'}
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}
