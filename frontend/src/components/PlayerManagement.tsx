import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    Check,
    Activity,
    Award,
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

import { type Player } from "@/data/initialData"
import p1 from "@/assets/images/team/logo2.png"

interface Props {
    selectedTeamId?: string | null
}

export default function PlayerManagement({ selectedTeamId }: Props) {
    const [players, setPlayers] = useState<Player[]>([])
    const [teams, setTeams] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingPlayer, setEditingPlayer] = useState<Player | null>(null)

    // Sync from API
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true)
            try {
                // Fetch Players
                const respP = await fetch('/api/players/')
                const dataP = await respP.json()
                setPlayers(dataP.map((p: any) => ({
                    id: p.id,
                    firstName: p.first_name,
                    lastName: p.last_name,
                    position: p.position,
                    number: p.number,
                    teamId: p.team_id_slug,
                    image: p.image || "",
                    isCaptain: p.is_captain || false
                })))

                // Fetch Teams
                const respT = await fetch('/api/teams/')
                const dataT = await respT.json()
                setTeams(dataT)
            } catch (error) {
                console.error("Failed to fetch data:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        position: "",
        number: 0,
        teamId: selectedTeamId || "",
        image: "",
        isCaptain: false
    })

    useEffect(() => {
        if (!editingPlayer) {
            setFormData(prev => ({
                ...prev,
                teamId: selectedTeamId || (teams.length > 0 ? teams[0].team_id : "")
            }))
        }
    }, [selectedTeamId, editingPlayer, teams])

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            const reader = new FileReader()
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, image: reader.result as string }))
            }
            reader.readAsDataURL(file)
        }
    }

    const filteredPlayers = players.filter(p => {
        const matchesSearch = `${p.firstName} ${p.lastName}`.toLowerCase().includes(search.toLowerCase())
        const matchesTeam = selectedTeamId ? p.teamId === selectedTeamId : true
        return matchesSearch && matchesTeam
    })

    const handleOpenModal = (player?: Player) => {
        if (player) {
            setEditingPlayer(player)
            setFormData({
                firstName: player.firstName,
                lastName: player.lastName,
                position: player.position,
                number: player.number,
                teamId: player.teamId,
                image: player.image,
                isCaptain: (player as any).isCaptain || false
            })
        } else {
            setEditingPlayer(null)
            setFormData({
                firstName: "",
                lastName: "",
                position: "",
                number: 0,
                teamId: selectedTeamId || (teams.length > 0 ? teams[0].team_id : ""),
                image: "",
                isCaptain: false
            })
        }
        setIsModalOpen(true)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        // Use the teams state we already fetched
        const targetTeam = teams.find((t: any) => t.team_id === formData.teamId)

        if (!targetTeam) {
            alert("Error: Team not found.")
            return
        }

        const payload = {
            first_name: formData.firstName,
            last_name: formData.lastName,
            position: formData.position,
            number: formData.number,
            team: targetTeam.id,
            image: formData.image,
            is_captain: formData.isCaptain
        }

        try {
            const token = localStorage.getItem('lsxb_token')
            let res
            if (editingPlayer) {
                res = await fetch(`/api/players/${editingPlayer.id}/`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(payload)
                })
            } else {
                res = await fetch(`/api/players/`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(payload)
                })
            }

            if (res.ok) {
                // Refresh list
                const refreshRes = await fetch('/api/players/')
                const data = await refreshRes.json()
                setPlayers(data.map((p: any) => ({
                    id: p.id,
                    firstName: p.first_name,
                    lastName: p.last_name,
                    position: p.position,
                    number: p.number,
                    teamId: p.team_id_slug,
                    image: p.image || p1,
                    isCaptain: p.is_captain || false
                })))
                setIsModalOpen(false)
            } else {
                alert("Session expired or unauthorized. Please log in again.")
            }
        } catch (error) {
            console.error("Save failed:", error)
        }
    }

    const handleDelete = async (id: string) => {
        if (confirm("Are you sure you want to remove this player?")) {
            try {
                const token = localStorage.getItem('lsxb_token')
                const res = await fetch(`/api/players/${id}/`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                })
                if (res.ok) {
                    setPlayers(players.filter(p => p.id !== id))
                } else {
                    alert("Unauthorized. Only admins can delete players.")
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
                    <h1 className="text-4xl font-black italic tracking-tighter uppercase mb-2">
                        {selectedTeamId ? `${selectedTeamId.toUpperCase()} Roster` : "Player Management"}
                    </h1>
                    <p className="text-gray-500 text-sm font-medium">Manage player profiles, positions, and numbers.</p>
                </div>

                <Button
                    onClick={() => handleOpenModal()}
                    className="bg-red-600 hover:bg-red-700 text-white px-8 py-7 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 shadow-[0_0_40px_rgba(220,38,38,0.3)] transition-all active:scale-95 h-auto"
                >
                    <Plus size={18} />
                    Add New Player
                </Button>
            </div>

            <div className="relative group max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors z-10" size={18} />
                <Input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter by name..."
                    className="bg-white/5 border-white/10 rounded-2xl py-7 pl-12 pr-4 text-sm font-bold focus:border-red-500/50 transition-all text-white"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                    {loading ? (
                        <div className="col-span-full flex flex-col items-center justify-center py-20 gap-4">
                            <div className="w-10 h-10 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
                            <p className="text-gray-500 font-black uppercase tracking-[0.2em] italic text-[10px]">Loading Franchise Data...</p>
                        </div>
                    ) : filteredPlayers.map((player) => (
                        <motion.div
                            layout
                            key={player.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-white/5 border border-white/10 rounded-[2.5rem] p-6 flex flex-col gap-6 group hover:border-white/20 transition-all shadow-xl"
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 bg-black rounded-2xl border border-white/5 overflow-hidden flex items-end justify-center">
                                        <img src={player.image} alt="" className="w-full h-full object-contain object-bottom grayscale group-hover:grayscale-0 transition-all" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <div className="text-[10px] font-black uppercase tracking-widest text-red-500">#{player.number}</div>
                                            {(player as any).isCaptain && (
                                                <span className="text-[8px] bg-red-600/20 text-red-500 px-2 py-0.5 rounded font-black uppercase tracking-widest border border-red-500/20">Captain</span>
                                            )}
                                        </div>
                                        <h3 className="text-xl font-black italic uppercase tracking-tighter">{player.firstName} {player.lastName}</h3>
                                    </div>
                                </div>
                                <div className="flex gap-1">
                                    <button onClick={() => handleOpenModal(player)} className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-gray-500 hover:text-white transition-all">
                                        <Edit2 size={14} />
                                    </button>
                                    <button onClick={() => handleDelete(player.id)} className="p-3 bg-white/5 hover:bg-red-500/20 rounded-xl text-gray-500 hover:text-red-500 transition-all">
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-black/40 rounded-xl p-3 border border-white/5">
                                    <div className="flex items-center gap-2 text-gray-600 text-[9px] font-black uppercase tracking-widest mb-1">
                                        <Activity size={10} /> Position
                                    </div>
                                    <div className="text-xs font-black uppercase">{player.position}</div>
                                </div>
                                <div className="bg-black/40 rounded-xl p-3 border border-white/5">
                                    <div className="flex items-center gap-2 text-gray-600 text-[9px] font-black uppercase tracking-widest mb-1">
                                        <Award size={10} /> Team
                                    </div>
                                    <div className="text-xs font-black uppercase">{player.teamId.replace(/-/g, ' ')}</div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-xl bg-[#121212] border-white/10 rounded-[3rem] p-10 md:p-14 shadow-2xl overflow-hidden">
                    <DialogHeader className="mb-8 text-center">
                        <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter mb-2 text-white">
                            {editingPlayer ? "Edit Profile" : "New Player"}
                        </DialogTitle>
                        <p className="text-gray-500 text-sm font-medium">Set the player attributes for the franchise roster.</p>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Image Upload */}
                        <div className="flex flex-col items-center justify-center mb-10 group/img">
                            <div className="relative w-32 h-32 rounded-[2.5rem] bg-white/[0.02] border border-white/10 overflow-hidden flex items-center justify-center mb-4 group-hover/img:border-red-500/50 transition-all">
                                {formData.image ? (
                                    <img src={formData.image} alt="Preview" className="w-full h-full object-cover object-top grayscale group-hover/img:grayscale-0 transition-all" />
                                ) : (
                                    <Camera className="text-gray-700" size={40} />
                                )}
                                <label className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 flex flex-col items-center justify-center cursor-pointer transition-all duration-300">
                                    <Upload className="text-white mb-1" size={24} />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-white">Upload</span>
                                    <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                                </label>
                            </div>
                            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Player Headshot</div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">First Name</Label>
                                <Input required value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })} className="bg-white/[0.02] border-white/10 rounded-2xl py-7 px-6 text-sm font-medium transition-all text-white" />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">Last Name</Label>
                                <Input required value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })} className="bg-white/[0.02] border-white/10 rounded-2xl py-7 px-6 text-sm font-medium transition-all text-white" />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">Position</Label>
                                <Input required value={formData.position} onChange={e => setFormData({ ...formData, position: e.target.value })} placeholder="e.g. Point Guard" className="bg-white/[0.02] border-white/10 rounded-2xl py-7 px-6 text-sm font-medium transition-all text-white" />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">Jersey Number</Label>
                                <Input type="number" required value={formData.number} onChange={e => setFormData({ ...formData, number: parseInt(e.target.value) || 0 })} className="bg-white/[0.02] border-white/10 rounded-2xl py-7 px-6 text-sm font-medium transition-all text-white" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">Assign to Team</Label>
                            <select
                                value={formData.teamId}
                                onChange={e => setFormData({ ...formData, teamId: e.target.value })}
                                className="w-full bg-[#121212] border border-white/10 rounded-2xl py-4 px-6 text-sm font-medium text-white focus:outline-none focus:border-red-500/50 appearance-none shadow-xl cursor-pointer outline-none"
                            >
                                {teams.map((team) => (
                                    <option key={team.id} value={team.team_id} className="bg-[#121212] text-white py-2">
                                        {team.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-center gap-3 bg-white/[0.02] p-6 rounded-2xl border border-white/10 mt-6">
                            <input
                                type="checkbox"
                                checked={formData.isCaptain}
                                onChange={e => setFormData({ ...formData, isCaptain: e.target.checked })}
                                className="w-5 h-5 rounded accent-red-600 cursor-pointer shadow-xl border border-white/10"
                                id="is_captain"
                            />
                            <Label htmlFor="is_captain" className="text-xs font-black uppercase tracking-widest cursor-pointer text-white">Team Captain</Label>
                        </div>

                        <Button type="submit" className="w-full bg-white text-black py-8 h-auto rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-gray-200 transition-all flex items-center justify-center gap-2 mt-4 shadow-xl">
                            <Check size={16} />
                            {editingPlayer ? "Update Character" : "Draft Player"}
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}
