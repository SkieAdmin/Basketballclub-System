import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowLeft, Plus, CheckCircle2, User, Shield, Phone, Facebook, Search } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog"
import logo from "@/assets/images/team/logo2.png"

interface Draftee {
    id?: number
    full_name: string
    position: string
    contact_info: string
}

export default function DrafteePage() {
    const [draftees, setDraftees] = useState<Draftee[]>([])
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [searchTerm, setSearchTerm] = useState("")
    const [loading, setLoading] = useState(true)
    const [formData, setFormData] = useState<Draftee>({
        full_name: "",
        position: "",
        contact_info: ""
    })
    const [showSuccess, setShowSuccess] = useState(false)

    useEffect(() => {
        fetchDraftees()
    }, [])

    const fetchDraftees = async () => {
        try {
            const response = await fetch('/api/draftees/')
            const data = await response.json()
            setDraftees(data)
        } catch (error) {
            console.error("Error fetching draftees:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!formData.full_name || !formData.position || !formData.contact_info) return

        try {
            const response = await fetch('/api/draftees/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            })

            if (response.ok) {
                const newDraftee = await response.json()
                setDraftees([...draftees, newDraftee])
                setFormData({ full_name: "", position: "", contact_info: "" })
                setIsModalOpen(false)
                setShowSuccess(true)
                setTimeout(() => setShowSuccess(false), 3000)
            }
        } catch (error) {
            console.error("Error submitting draftee:", error)
        }
    }

    const filteredDraftees = draftees.filter(d =>
        d.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.position.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="min-h-screen bg-[#050505] text-white font-sans relative overflow-hidden flex flex-col">
            {/* dynamic Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(220,38,38,0.1),transparent_50%)]" />
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-red-600/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-red-900/5 rounded-full blur-[120px]" />
            </div>

            {/* Header */}
            <header className="relative z-10 px-6 h-24 border-b border-white/5 bg-black/50 backdrop-blur-xl sticky top-0">
                <div className="max-w-6xl mx-auto h-full flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-4 group">
                        <img src={logo} alt="Logo" className="w-12 h-12 group-hover:scale-105 transition-transform" />
                        <div className="flex flex-col">
                            <span className="text-2xl font-black italic tracking-tighter leading-none whitespace-nowrap mb-1">SAN RIO</span>
                            <span className="text-[9px] uppercase tracking-[0.3em] text-red-500 font-black leading-none">DRAFTEES</span>
                        </div>
                    </Link>

                    <div className="flex items-center gap-6">
                        <div className="hidden md:flex items-center bg-white/5 border border-white/10 rounded-full px-4 py-2 group focus-within:border-red-500/50 transition-all">
                            <Search size={16} className="text-gray-500 group-focus-within:text-red-500" />
                            <input
                                type="text"
                                placeholder="Search draftees..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="bg-transparent border-none outline-none text-xs font-bold tracking-widest px-3 w-48 text-white"
                            />
                        </div>
                        <Button variant="ghost" className="text-gray-500 hover:text-white hover:bg-white/5 transition-all flex items-center gap-2 group p-0 px-4 h-10 rounded-full" asChild>
                            <Link to="/">
                                <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                                <span className="text-xs font-black tracking-widest">BACK TO ARENA</span>
                            </Link>
                        </Button>
                    </div>
                </div>
            </header>

            <main className="relative z-10 flex-grow py-20 px-6">
                <div className="max-w-5xl mx-auto space-y-16">
                    {/* Hero Title Section */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
                        <div className="space-y-4">
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="inline-flex items-center gap-3 px-4 py-1.5 bg-red-600/10 border border-red-600/30 rounded-full text-[10px] font-black text-red-500 tracking-[0.3em] uppercase"
                            >
                                <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
                                Season 4 Enrollment
                            </motion.div>
                            <h1 className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter leading-[0.8]">
                                DRAFT <br />
                                <span className="text-red-600">HUB.</span>
                            </h1>
                        </div>

                        <Button
                            onClick={() => setIsModalOpen(true)}
                            className="bg-red-600 hover:bg-white hover:text-black transition-all px-10 py-8 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-[0_20px_40px_rgba(220,38,38,0.3)] group h-auto"
                        >
                            <Plus className="mr-2 group-hover:rotate-90 transition-transform" /> Register Now
                        </Button>
                    </div>

                    {/* Table View */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white/[0.02] border border-white/10 rounded-[2.5rem] overflow-hidden backdrop-blur-3xl shadow-3xl"
                    >
                        <div className="grid grid-cols-12 bg-white/5 border-b border-white/10 py-6 px-10 text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">
                            <div className="col-span-5 flex items-center gap-2"><User size={12} className="text-red-500" /> Full Name</div>
                            <div className="col-span-3 flex items-center gap-2"><Shield size={12} className="text-red-500" /> Position</div>
                            <div className="col-span-4 flex items-center gap-2"><Facebook size={12} className="text-red-500" /> Contact Info</div>
                        </div>

                        <div className="divide-y divide-white/5">
                            {loading ? (
                                <div className="py-20 flex flex-col items-center justify-center gap-4">
                                    <div className="w-8 h-8 border-4 border-red-600/20 border-t-red-600 rounded-full animate-spin" />
                                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-600">Loading Rosters...</span>
                                </div>
                            ) : (
                                <>
                                    <AnimatePresence mode="popLayout">
                                        {filteredDraftees.map((d, idx) => (
                                            <motion.div
                                                key={d.id || idx}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                className="grid grid-cols-12 py-10 px-10 items-center hover:bg-white/[0.03] transition-colors group"
                                            >
                                                <div className="col-span-5">
                                                    <div className="text-xl font-black italic tracking-tighter uppercase group-hover:text-red-500 transition-colors">{d.full_name}</div>
                                                </div>
                                                <div className="col-span-3">
                                                    <span className="px-3 py-1 bg-red-600/10 border border-red-600/20 text-red-500 rounded-full text-[10px] font-black tracking-widest">
                                                        {d.position}
                                                    </span>
                                                </div>
                                                <div className="col-span-4 text-gray-400 font-bold text-sm tracking-wide">
                                                    {d.contact_info}
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>

                                    {/* Empty Interactive Row */}
                                    <motion.div
                                        whileHover={{ backgroundColor: "rgba(255,255,255,0.05)" }}
                                        onClick={() => setIsModalOpen(true)}
                                        className="grid grid-cols-12 py-12 px-10 items-center cursor-pointer border-t border-dashed border-white/10"
                                    >
                                        <div className="col-span-12 flex flex-col items-center gap-3 text-gray-600 group hover:text-red-500 transition-all">
                                            <div className="w-12 h-12 rounded-full border border-dashed border-white/20 flex items-center justify-center group-hover:border-red-500/50 group-hover:scale-110 transition-all">
                                                <Plus size={24} />
                                            </div>
                                            <span className="text-[10px] font-black uppercase tracking-[0.5em]">Join the Selection</span>
                                        </div>
                                    </motion.div>
                                </>
                            )}
                        </div>
                    </motion.div>
                </div>
            </main>

            {/* Success Notification */}
            <AnimatePresence>
                {showSuccess && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, x: "-50%" }}
                        animate={{ opacity: 1, y: 0, x: "-50%" }}
                        exit={{ opacity: 0, y: 50, x: "-50%" }}
                        className="fixed bottom-10 left-1/2 z-50 bg-white text-black px-10 py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs flex items-center gap-4 shadow-[0_30px_60px_rgba(0,0,0,0.5)] border border-white/10"
                    >
                        <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                            <CheckCircle2 size={16} className="text-white" />
                        </div>
                        Enrolled in the Hub Successfully
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Premium Registration Modal */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-xl bg-[#0a0a0a] border border-white/10 rounded-[3rem] p-12 shadow-2xl overflow-hidden selection:bg-red-600 text-white">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/10 rounded-full blur-[80px] -mr-32 -mt-32" />

                    <DialogHeader className="relative z-10 mb-10">
                        <DialogTitle className="text-4xl font-black italic uppercase tracking-tighter leading-none mb-2">Join the <span className="text-red-600">Draft</span></DialogTitle>
                        <DialogDescription className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Prepare for Season 4 Selection</DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="relative z-10 space-y-8">
                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 ml-2">Official Name</Label>
                            <div className="relative group">
                                <User className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors" size={18} />
                                <Input
                                    required
                                    value={formData.full_name}
                                    onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                                    placeholder="Enter full name"
                                    className="bg-white/5 border-white/10 rounded-2xl py-8 pl-14 pr-6 text-sm font-bold text-white focus:ring-2 focus:ring-red-600/20 focus:border-red-600 transition-all uppercase tracking-widest"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 ml-2">Primary Position</Label>
                                <div className="relative group">
                                    <Shield className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors" size={18} />
                                    <Input
                                        required
                                        value={formData.position}
                                        onChange={e => setFormData({ ...formData, position: e.target.value })}
                                        placeholder="e.g. Center"
                                        className="bg-white/5 border-white/10 rounded-2xl py-8 pl-14 pr-6 text-sm font-bold text-white focus:border-red-600 transition-all uppercase tracking-widest"
                                    />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 ml-2">Contact Link</Label>
                                <div className="relative group">
                                    <Phone className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors" size={18} />
                                    <Input
                                        required
                                        value={formData.contact_info}
                                        onChange={e => setFormData({ ...formData, contact_info: e.target.value })}
                                        placeholder="FB or Phone"
                                        className="bg-white/5 border-white/10 rounded-2xl py-8 pl-14 pr-6 text-sm font-bold text-white focus:border-red-600 transition-all tracking-widest"
                                    />
                                </div>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="w-full py-10 h-auto bg-red-600 hover:bg-white hover:text-black rounded-[2rem] font-black uppercase tracking-[0.3em] text-xs transition-all shadow-[0_20px_50px_rgba(220,38,38,0.3)] group relative overflow-hidden mt-6"
                        >
                            <span className="relative z-10">Finalize Entry</span>
                            <div className="absolute inset-0 bg-gradient-to-r from-red-600 via-red-500 to-red-600 group-hover:opacity-0 transition-opacity" />
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Footer */}
            <footer className="relative z-10 py-16 flex flex-col items-center gap-6 mt-auto border-t border-white/5 bg-black/30 backdrop-blur-md">
                <img src={logo} alt="Logo" className="w-10 h-10 grayscale opacity-20" />
                <p className="text-[10px] text-gray-800 font-bold uppercase tracking-[0.4em] italic">&copy; 2026 San Rio Ball Club</p>
            </footer>
        </div>
    )
}
