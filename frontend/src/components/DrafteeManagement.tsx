import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Trash2,
    Search,
    UserPlus,
    Loader2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface Draftee {
    id: number
    full_name: string
    position: string
    contact_info: string
    created_at: string
}

export default function DrafteeManagement() {
    const [draftees, setDraftees] = useState<Draftee[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")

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

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to remove this draftee?")) return

        try {
            const response = await fetch(`/api/draftees/${id}/`, {
                method: 'DELETE',
            })
            if (response.ok) {
                setDraftees(draftees.filter(d => d.id !== id))
            }
        } catch (error) {
            console.error("Error deleting draftee:", error)
        }
    }

    const filteredDraftees = draftees.filter(d =>
        d.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.position.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-4xl font-black italic uppercase tracking-tighter">Draftee <span className="text-red-600">Pool</span></h2>
                    <p className="text-gray-500 font-bold uppercase tracking-[0.2em] text-[10px] mt-2">Manage Season 4 Applicants</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative group overflow-hidden">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors z-10" size={18} />
                        <Input
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search names or positions..."
                            className="bg-white/5 border-white/10 rounded-2xl py-7 pl-14 pr-6 text-sm font-bold w-80 focus:border-red-600 transition-all text-white"
                        />
                    </div>
                </div>
            </div>

            <div className="bg-white/[0.02] border border-white/10 rounded-[2.5rem] overflow-hidden backdrop-blur-3xl shadow-3xl">
                <div className="grid grid-cols-12 bg-white/5 border-b border-white/10 py-6 px-10 text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">
                    <div className="col-span-4 flex items-center gap-2">Full Name</div>
                    <div className="col-span-3 flex items-center gap-2">Position</div>
                    <div className="col-span-3 flex items-center gap-2">Contact Link</div>
                    <div className="col-span-2 flex justify-end">Actions</div>
                </div>

                <div className="divide-y divide-white/5">
                    {loading ? (
                        <div className="py-32 flex flex-col items-center justify-center gap-4">
                            <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-700">Accessing Database...</span>
                        </div>
                    ) : (
                        <AnimatePresence mode="popLayout">
                            {filteredDraftees.length > 0 ? (
                                filteredDraftees.map((d) => (
                                    <motion.div
                                        key={d.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="grid grid-cols-12 py-10 px-10 items-center hover:bg-white/[0.03] transition-colors group"
                                    >
                                        <div className="col-span-4">
                                            <div className="text-xl font-black italic tracking-tighter uppercase group-hover:text-red-500 transition-colors">{d.full_name}</div>
                                            <div className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mt-1">Joined {new Date(d.created_at).toLocaleDateString()}</div>
                                        </div>
                                        <div className="col-span-3">
                                            <span className="px-4 py-1.5 bg-red-600/10 border border-red-600/20 text-red-500 rounded-full text-[10px] font-black tracking-widest uppercase">
                                                {d.position}
                                            </span>
                                        </div>
                                        <div className="col-span-3 text-gray-400 font-bold text-sm tracking-wide">
                                            {d.contact_info}
                                        </div>
                                        <div className="col-span-2 flex justify-end">
                                            <Button
                                                variant="ghost"
                                                onClick={() => handleDelete(d.id)}
                                                className="w-12 h-12 rounded-2xl hover:bg-red-600/10 hover:text-red-500 text-gray-700 transition-all p-0"
                                            >
                                                <Trash2 size={20} />
                                            </Button>
                                        </div>
                                    </motion.div>
                                ))
                            ) : (
                                <div className="py-32 flex flex-col items-center justify-center gap-6 text-center">
                                    <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center text-gray-800">
                                        <UserPlus size={40} />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xl font-black italic uppercase tracking-tighter text-gray-700">No Draftees Yet</p>
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-800">New applicants will appear here</p>
                                    </div>
                                </div>
                            )}
                        </AnimatePresence>
                    )}
                </div>
            </div>
        </div>
    )
}
