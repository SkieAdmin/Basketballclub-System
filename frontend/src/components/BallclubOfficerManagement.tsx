import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Trash2, Camera, Upload, Check, UserCircle, Edit2, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

export interface BallclubOfficer {
    id: number
    full_name: string
    position: string
    image: string
}

export default function BallclubOfficerManagement() {
    const [officers, setOfficers] = useState<BallclubOfficer[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingOfficer, setEditingOfficer] = useState<BallclubOfficer | null>(null)

    const [formData, setFormData] = useState({
        full_name: "",
        position: "",
        image: ""
    })

    const fetchOfficers = async () => {
        setLoading(true)
        try {
            const response = await fetch('/api/ballclub-officers/')
            const data = await response.json()
            setOfficers(data)
        } catch (error) {
            console.error("Failed to fetch officers:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchOfficers()
    }, [])

    const filteredOfficers = officers.filter(o =>
        o.full_name.toLowerCase().includes(search.toLowerCase()) ||
        o.position.toLowerCase().includes(search.toLowerCase())
    )

    const handleOpenModal = (officer?: BallclubOfficer) => {
        if (officer) {
            setEditingOfficer(officer)
            setFormData({
                full_name: officer.full_name,
                position: officer.position,
                image: officer.image || ""
            })
        } else {
            setEditingOfficer(null)
            setFormData({
                full_name: "",
                position: "",
                image: ""
            })
        }
        setIsModalOpen(true)
    }

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            const reader = new FileReader()
            reader.onloadend = () => setFormData(prev => ({ ...prev, image: reader.result as string }))
            reader.readAsDataURL(file)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const token = localStorage.getItem('lsxb_token')
            const method = editingOfficer ? 'PUT' : 'POST'
            const url = editingOfficer
                ? `/api/ballclub-officers/${editingOfficer.id}/`
                : '/api/ballclub-officers/'

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            })

            if (res.ok) {
                fetchOfficers()
                setIsModalOpen(false)
            } else {
                alert("Operation failed. check credentials.")
            }
        } catch (error) {
            console.error("Save failed:", error)
        }
    }

    const handleDelete = async (id: number) => {
        if (confirm("Delete this officer?")) {
            try {
                const token = localStorage.getItem('lsxb_token')
                const res = await fetch(`/api/ballclub-officers/${id}/`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                })
                if (res.ok) {
                    setOfficers(officers.filter(n => n.id !== id))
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
                    <h1 className="text-4xl font-black italic tracking-tighter uppercase mb-2 text-white">Ballclub Officers</h1>
                    <p className="text-gray-500 text-sm font-medium">Manage the officers listed on the Ballclub Officer page.</p>
                </div>
                <Button onClick={() => handleOpenModal()} className="bg-red-600 hover:bg-red-700 text-white px-8 py-7 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 shadow-[0_0_40px_rgba(220,38,38,0.3)] transition-all active:scale-95 h-auto">
                    <Plus size={18} /> Add Officer
                </Button>
            </div>

            <div className="relative group max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors z-10" size={18} />
                <Input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search officers..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-6 pl-12 pr-4 text-sm focus:border-red-500/50 transition-all font-bold text-white"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                    {loading ? (
                        <div className="col-span-full flex flex-col items-center justify-center py-20 gap-4">
                            <div className="w-10 h-10 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
                        </div>
                    ) : filteredOfficers.map((officer) => (
                        <motion.div layout key={officer.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col gap-4 hover:border-white/20 transition-all group overflow-hidden">
                            <div className="w-full aspect-[4/5] rounded-2xl bg-black overflow-hidden border border-white/5 relative">
                                {officer.image ? (
                                    <img src={officer.image} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-800"><UserCircle size={60} /></div>
                                )}
                            </div>
                            <div className="text-center">
                                <h3 className="text-xl font-black italic uppercase tracking-tighter text-white">{officer.full_name}</h3>
                                <p className="text-[10px] text-gray-500 uppercase tracking-[0.2em] font-black">{officer.position}</p>
                            </div>
                            <div className="flex gap-2 justify-center mt-2">
                                <Button variant="outline" onClick={() => handleOpenModal(officer)} className="flex-1 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border-none rounded-xl py-6 h-auto font-black uppercase tracking-widest text-[10px] transition-all"><Edit2 size={16} className="mr-2"/> Edit</Button>
                                <Button variant="outline" onClick={() => handleDelete(officer.id)} className="flex-1 bg-white/5 hover:bg-red-500/20 text-red-500 border-none rounded-xl py-6 h-auto font-black uppercase tracking-widest text-[10px] transition-all"><Trash2 size={16} className="mr-2"/> Delete</Button>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-md bg-[#0a0a0a] border-white/10 rounded-[3rem] shadow-2xl p-10">
                    <DialogHeader className="mb-8"><DialogTitle className="text-3xl font-black italic uppercase tracking-tighter text-white">{editingOfficer ? "Edit Officer" : "Add Officer"}</DialogTitle></DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Full Name</Label>
                            <Input required value={formData.full_name} onChange={e => setFormData({ ...formData, full_name: e.target.value })} className="bg-white/5 border-white/10 rounded-2xl py-7 px-6 text-sm font-bold text-white focus:border-red-500/50 transition-all" />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Position / Title</Label>
                            <Input required value={formData.position} onChange={e => setFormData({ ...formData, position: e.target.value })} className="bg-white/5 border-white/10 rounded-2xl py-7 px-6 text-sm font-bold text-white focus:border-red-500/50 transition-all" />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Portrait Image</Label>
                            <div className="relative group/img aspect-[4/5] w-1/2 mx-auto rounded-3xl bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center">
                                {formData.image ? <img src={formData.image} alt="" className="w-full h-full object-cover" /> : <Camera className="text-gray-800" size={32} />}
                                <label className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 flex flex-col items-center justify-center cursor-pointer transition-all">
                                    <Upload className="text-white mb-2" size={24} />
                                    <span className="text-[9px] font-black uppercase text-white">Upload</span>
                                    <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                                </label>
                            </div>
                        </div>
                        <Button type="submit" className="w-full bg-white text-black py-8 h-auto rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-red-600 hover:text-white transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2"><Check size={18} /> {editingOfficer ? "Update Officer" : "Publish Officer"}</Button>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}
