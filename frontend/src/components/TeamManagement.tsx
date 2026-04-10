import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    Shield,
    Users,
    Trophy,
    Check,
    Upload,
    Camera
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

import { type Team } from "@/data/initialData"

export default function TeamManagement() {
    const [teams, setTeams] = useState<Team[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingTeam, setEditingTeam] = useState<Team | null>(null)

    // Sync from API
    useEffect(() => {
        const fetchTeams = async () => {
            setLoading(true)
            try {
                const response = await fetch('/api/teams/')
                const data = await response.json()
                const formatted = data.map((t: any) => ({
                    id: t.id,
                    team_id: t.team_id,
                    name: t.name,
                    players: t.players_count,
                    championships: t.championships,
                    primaryColor: t.primary_color,
                    logo: t.logo
                }))
                setTeams(formatted)
            } catch (error) {
                console.error("Failed to fetch teams:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchTeams()
    }, [])

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        players: 0,
        championships: 0,
        primaryColor: "#7c3aed",
        logo: ""
    })

    const filteredTeams = teams.filter(t =>
        t.name.toLowerCase().includes(search.toLowerCase())
    )

    const handleOpenModal = (team?: Team) => {
        if (team) {
            setEditingTeam(team)
            setFormData({
                name: team.name,
                players: team.players,
                championships: team.championships,
                primaryColor: team.primaryColor,
                logo: team.logo || ""
            })
        } else {
            setEditingTeam(null)
            setFormData({ name: "", players: 0, championships: 0, primaryColor: "#7c3aed", logo: "" })
        }
        setIsModalOpen(true)
    }

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            const reader = new FileReader()
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, logo: reader.result as string }))
            }
            reader.readAsDataURL(file)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        const payload = {
            team_id: editingTeam ? editingTeam.team_id : formData.name.toLowerCase().replace(/\s+/g, '-'),
            name: formData.name,
            players_count: formData.players,
            championships: formData.championships,
            primary_color: formData.primaryColor,
            logo: formData.logo
        }

        try {
            const token = localStorage.getItem('lsxb_token')
            let res
            if (editingTeam) {
                res = await fetch(`/api/teams/${editingTeam.team_id}/`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(payload)
                })
            } else {
                res = await fetch(`/api/teams/`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(payload)
                })
            }

            if (res.ok) {
                const refreshRes = await fetch('/api/teams/')
                const data = await refreshRes.json()
                setTeams(data.map((t: any) => ({
                    id: t.id,
                    team_id: t.team_id,
                    name: t.name,
                    players: t.players_count,
                    championships: t.championships,
                    primaryColor: t.primary_color,
                    logo: t.logo
                })))
                setIsModalOpen(false)
            } else {
                alert("Unauthorized or Session Expired.")
            }
        } catch (error) {
            console.error("Save failed:", error)
        }
    }

    const handleDelete = async (team_id: string) => {
        if (confirm("Are you sure you want to delete this team?")) {
            try {
                const token = localStorage.getItem('lsxb_token')
                const res = await fetch(`/api/teams/${team_id}/`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                })
                if (res.ok) {
                    setTeams(teams.filter(t => t.team_id !== team_id))
                } else {
                    alert("Unauthorized action or item not found.")
                }
            } catch (error) {
                console.error("Delete failed:", error)
            }
        }
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter uppercase mb-2">Team Management</h1>
                    <p className="text-gray-500 text-sm font-medium">Add, update or remove teams from the roster.</p>
                </div>

                <Button
                    onClick={() => handleOpenModal()}
                    className="bg-red-600 hover:bg-red-700 text-white px-8 py-7 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 shadow-[0_0_40px_rgba(220,38,38,0.3)] transition-all active:scale-95 h-auto"
                >
                    <Plus size={18} />
                    Create New Team
                </Button>
            </div>

            {/* Toolbar */}
            <div className="relative group max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors z-10" size={18} />
                <Input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter teams..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-6 pl-12 pr-4 text-sm focus:border-red-500/50 transition-all font-bold"
                />
            </div>

            {/* Team Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                    {loading ? (
                        <div className="col-span-full flex flex-col items-center justify-center py-20 gap-4">
                            <div className="w-10 h-10 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
                            <p className="text-gray-500 font-black uppercase tracking-[0.2em] italic text-[10px]">Updating League Standings...</p>
                        </div>
                    ) : filteredTeams.map((team) => (
                        <motion.div
                            layout
                            key={team.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 flex flex-col gap-6 group hover:border-white/20 transition-all shadow-xl"
                        >
                            <div className="flex items-start justify-between">
                                <div className="w-16 h-16 rounded-[1.25rem] flex items-center justify-center font-black text-2xl italic shadow-2xl bg-black overflow-hidden border border-white/5">
                                    {team.logo ? (
                                        <img src={team.logo} alt={team.name} className="w-full h-full object-contain p-2" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: team.primaryColor }}>
                                            {team.name[0]}
                                        </div>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => handleOpenModal(team)}
                                        className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white transition-all border-none h-10 w-10"
                                    >
                                        <Edit2 size={16} />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => handleDelete(team.team_id)}
                                        className="p-3 bg-white/5 hover:bg-red-500/20 rounded-xl text-gray-400 hover:text-red-500 transition-all border-none h-10 w-10"
                                    >
                                        <Trash2 size={16} />
                                    </Button>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-4">{team.name}</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-black/40 rounded-2xl p-4 border border-white/5">
                                        <div className="flex items-center gap-2 text-gray-500 text-[10px] font-black uppercase tracking-widest mb-1">
                                            <Users size={12} /> Players
                                        </div>
                                        <div className="text-lg font-black">{team.players}</div>
                                    </div>
                                    <div className="bg-black/40 rounded-2xl p-4 border border-white/5">
                                        <div className="flex items-center gap-2 text-gray-500 text-[10px] font-black uppercase tracking-widest mb-1">
                                            <Trophy size={12} /> Titles
                                        </div>
                                        <div className="text-lg font-black">{team.championships}</div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-xl bg-[#121212] border-white/10 rounded-[3rem] shadow-2xl p-10 md:p-14 overflow-hidden">
                    <DialogHeader className="mb-6">
                        <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter text-white">
                            {editingTeam ? "Update Team" : "Add New Team"}
                        </DialogTitle>
                        <p className="text-gray-500 text-sm font-medium">Provide the following details for the team profile.</p>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">Team Name</Label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-5 flex items-center text-gray-500 group-focus-within:text-red-500 transition-colors z-10">
                                    <Shield size={18} />
                                </div>
                                <Input
                                    required
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g. Phoenix Suns"
                                    className="bg-white/[0.02] border-white/10 rounded-2xl py-7 pl-14 pr-6 text-sm font-bold transition-all text-white"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">Total Players</Label>
                                <Input
                                    type="number"
                                    value={formData.players}
                                    onChange={e => setFormData({ ...formData, players: parseInt(e.target.value) || 0 })}
                                    className="bg-white/[0.02] border-white/10 rounded-2xl py-7 px-6 text-sm font-bold transition-all text-white"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">Championships</Label>
                                <Input
                                    type="number"
                                    value={formData.championships}
                                    onChange={e => setFormData({ ...formData, championships: parseInt(e.target.value) || 0 })}
                                    className="bg-white/[0.02] border-white/10 rounded-2xl py-7 px-6 text-sm font-bold transition-all text-white"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">Team Identity</Label>
                            <div className="flex items-center gap-6">
                                {/* Logo Upload */}
                                <div className="relative group/logo">
                                    <div className="w-20 h-20 rounded-2xl bg-white/[0.02] border border-white/10 flex items-center justify-center overflow-hidden group-hover/logo:border-red-500/50 transition-all">
                                        {formData.logo ? (
                                            <img src={formData.logo} alt="Logo" className="w-full h-full object-contain p-2" />
                                        ) : (
                                            <Camera className="text-gray-700" size={24} />
                                        )}
                                        <label className="absolute inset-0 bg-black/60 opacity-0 group-hover/logo:opacity-100 flex flex-col items-center justify-center cursor-pointer transition-all duration-300">
                                            <Upload className="text-white mb-1" size={16} />
                                            <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                                        </label>
                                    </div>
                                </div>

                                <div className="flex-grow flex items-center gap-4">
                                    <input
                                        type="color"
                                        value={formData.primaryColor}
                                        onChange={e => setFormData({ ...formData, primaryColor: e.target.value })}
                                        className="w-14 h-14 bg-transparent border-none outline-none cursor-pointer rounded-xl overflow-hidden p-0"
                                    />
                                    <div className="text-gray-500 font-mono text-[10px] uppercase">{formData.primaryColor}</div>
                                </div>
                            </div>
                            <p className="text-[9px] text-gray-600 font-medium ml-1 mt-2 tracking-wider">Upload team logo and select a brand color.</p>
                        </div>

                        <Button
                            type="submit"
                            className="w-full bg-white text-black py-8 h-auto rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-gray-200 transition-all flex items-center justify-center gap-2 mt-4"
                        >
                            <Check size={16} />
                            {editingTeam ? "Save Changes" : "Confirm Team Creation"}
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}
