import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Calendar,
    Phone,
    MessageSquare,
    Trash2,
    Zap,
    Clock
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface TuneUpRequest {
    id: number
    team_name: string
    date: string
    description: string
    phone_number: string
    created_at: string
}

export default function TuneUpManagement() {
    const [requests, setRequests] = useState<TuneUpRequest[]>([])
    const [loading, setLoading] = useState(true)

    const fetchRequests = async () => {
        try {
            const token = localStorage.getItem('lsxb_token')
            const res = await fetch('/api/tune-up-games/', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
            const data = await res.json()
            setRequests(data)
        } catch (e) {
            console.error("Failed to fetch tune-up requests", e)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchRequests()
    }, [])

    const handleDelete = async (id: number) => {
        if (!confirm("Remove this tune-up request?")) return

        try {
            const token = localStorage.getItem('lsxb_token')
            const res = await fetch(`/api/tune-up-games/${id}/`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (res.ok) {
                setRequests(requests.filter(r => r.id !== id))
            } else {
                alert("Failed to delete the request.")
            }
        } catch (e) {
            console.error("Delete failed", e)
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-12 h-12 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
                <p className="text-gray-500 font-black uppercase tracking-[0.3em] italic text-xs">Fetching Arena Requests...</p>
            </div>
        )
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h1 className="text-4xl font-black italic tracking-tighter uppercase mb-2">Tune-up Requests</h1>
                <p className="text-gray-500 text-sm font-medium">Manage pending game invitations from external teams.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                    {requests.length === 0 ? (
                        <div className="col-span-full py-32 text-center bg-white/[0.02] border border-dashed border-white/10 rounded-[3rem]">
                            <Zap size={48} className="mx-auto text-gray-800 mb-4 opacity-20" />
                            <p className="text-[11px] font-black uppercase tracking-[0.3em] text-gray-700">No battle invitations yet</p>
                        </div>
                    ) : (
                        requests.map((request) => (
                            <motion.div
                                layout
                                key={request.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 flex flex-col gap-6 group hover:border-red-500/30 transition-all shadow-xl relative overflow-hidden"
                            >
                                {/* Active Indicator */}
                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-600 to-transparent opacity-30" />

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 bg-red-600/10 rounded-2xl flex items-center justify-center text-red-500 border border-red-500/20 shadow-[0_0_20px_rgba(220,38,38,0.1)]">
                                            <Zap size={24} className="fill-current" />
                                        </div>
                                        <div>
                                            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-red-500 mb-1">CHALLENGER</div>
                                            <h3 className="text-xl font-black italic uppercase tracking-tighter">{request.team_name}</h3>
                                        </div>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        onClick={() => handleDelete(request.id)}
                                        className="p-3 h-auto bg-white/5 hover:bg-red-500/20 rounded-xl text-gray-500 hover:text-red-500 transition-all"
                                    >
                                        <Trash2 size={16} />
                                    </Button>
                                </div>

                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-black/40 rounded-2xl p-4 border border-white/5">
                                            <div className="flex items-center gap-2 text-gray-600 text-[9px] font-black uppercase tracking-widest mb-2">
                                                <Calendar size={12} className="text-red-500" /> PROPOSED DATE
                                            </div>
                                            <div className="text-xs font-black uppercase tracking-tight text-white italic">
                                                {new Date(request.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </div>
                                        </div>
                                        <div className="bg-black/40 rounded-2xl p-4 border border-white/5">
                                            <div className="flex items-center gap-2 text-gray-600 text-[9px] font-black uppercase tracking-widest mb-2">
                                                <Phone size={12} className="text-red-500" /> CONTACT
                                            </div>
                                            <div className="text-xs font-black uppercase tracking-tight text-white italic truncate">
                                                {request.phone_number}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-black/40 rounded-2xl p-5 border border-white/5">
                                        <div className="flex items-center gap-2 text-gray-600 text-[9px] font-black uppercase tracking-widest mb-3">
                                            <MessageSquare size={12} className="text-red-500" /> REQUEST NOTE
                                        </div>
                                        <p className="text-[11px] leading-relaxed text-gray-400 font-medium italic">
                                            "{request.description || "No specific details provided."}"
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between pt-2">
                                        <div className="flex items-center gap-2 text-gray-600 text-[8px] font-black uppercase tracking-widest">
                                            <Clock size={10} /> Received {new Date(request.created_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </div>
        </div>
    )
}
