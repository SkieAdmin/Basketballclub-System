import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowLeft, UserCircle, Star } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import logo from "@/assets/images/team/logo2.png"

interface BallclubOfficer {
    id: number
    full_name: string
    position: string
    image: string
}

export default function BallclubOfficerPage() {
    const [officers, setOfficers] = useState<BallclubOfficer[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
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
        fetchOfficers()
    }, [])

    return (
        <div className="min-h-screen bg-black text-white selection:bg-red-600 font-sans relative overflow-hidden flex flex-col">
            {/* Background elements */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-b from-black via-black/90 to-black/95" />
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-red-600/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-white/5 rounded-full blur-[120px]" />
            </div>

            {/* Header */}
            <div className="relative z-10 px-6 h-24 flex items-center justify-between max-w-6xl mx-auto w-full">
                <Link to="/" className="flex items-center gap-3 group">
                    <img src={logo} alt="Logo" className="w-9 h-9 group-hover:scale-105 transition-transform" />
                    <div className="flex flex-col">
                        <span className="text-lg font-black italic tracking-tighter leading-none whitespace-nowrap mb-1">SAN RIO</span>
                        <span className="text-[7px] uppercase tracking-[0.3em] text-red-500 font-bold leading-none">CLUB OFFICERS</span>
                    </div>
                </Link>
                <Button variant="ghost" className="text-gray-500 hover:text-white hover:bg-white/5 transition-all flex items-center gap-2 group p-0 px-4 h-10" asChild>
                    <Link to="/">
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-xs font-bold tracking-widest">BACK TO ARENA</span>
                    </Link>
                </Button>
            </div>

            <main className="relative z-10 flex-grow py-12 px-6">
                <div className="max-w-6xl mx-auto">
                    {/* Hero Title */}
                    <div className="mb-16 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600/10 border border-red-600/30 rounded-full text-[10px] font-black text-red-500 mb-6 tracking-[0.3em] uppercase"
                        >
                            <Star size={14} className="animate-pulse" />
                            Leadership Team
                        </motion.div>
                        <h1 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter mb-4">Ballclub Officers</h1>
                        <p className="text-gray-500 max-w-lg mx-auto font-medium italic">Meet the dedicated leaders behind San Rio Basketball Club.</p>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <div className="w-12 h-12 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
                            <p className="text-gray-500 font-black uppercase tracking-[0.3em] italic text-xs">Loading Officers...</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            <AnimatePresence mode="popLayout">
                                {officers.map((officer, index) => (
                                    <motion.div
                                        key={officer.id}
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                                        className="group relative"
                                    >
                                        <div className="relative w-full aspect-[4/5] bg-gradient-to-b from-[#1a0e0e] to-[#050505] rounded-[2rem] overflow-hidden mb-6 border border-white/5 group-hover:border-red-600/30 transition-all duration-500 shadow-[0_20px_40px_rgba(0,0,0,0.8)] card-reflection">
                                            {/* Ambient Background Elements */}
                                            <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-red-600/5 to-transparent" />
                                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(185,28,28,0.08),transparent_80%)]" />

                                            {officer.image ? (
                                                <motion.img
                                                    whileHover={{ scale: 1.05, y: -5 }}
                                                    src={officer.image}
                                                    alt={officer.full_name}
                                                    className="w-full h-full object-cover object-bottom filter grayscale brightness-110 contrast-115 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-700 pointer-events-none"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex flex-col items-center justify-center text-gray-800 opacity-50">
                                                    <UserCircle size={80} className="mb-4" />
                                                    <span className="text-[10px] font-black tracking-[0.3em] uppercase">No Portrait</span>
                                                </div>
                                            )}
                                            
                                            {/* Subtle Shadow Overlay for Legibility */}
                                            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black to-transparent opacity-80" />
                                            
                                            <div className="absolute bottom-6 inset-x-0 px-6 text-center z-10 transition-transform duration-500 group-hover:-translate-y-2">
                                                <h3 className="text-xl font-black italic uppercase tracking-tighter text-white drop-shadow-md">{officer.full_name}</h3>
                                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-red-500 mt-1">{officer.position}</p>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {officers.length === 0 && (
                                <div className="col-span-full py-24 text-center">
                                    <UserCircle size={48} className="mx-auto text-gray-800 mb-4 opacity-20" />
                                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-700 italic">No officers announced yet</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>

            {/* Footer */}
            <footer className="py-20 px-6 border-t border-white/5 bg-black mt-20 relative z-10">
                <div className="max-w-6xl mx-auto flex flex-col items-center gap-8">
                    <div className="flex items-center gap-3">
                        <img src={logo} alt="San Rio Logo" className="w-12 h-12" />
                        <span className="text-3xl font-black tracking-tighter italic">San Rio</span>
                    </div>
                    <div className="text-[10px] text-gray-700 font-bold uppercase tracking-[0.4em]">
                        &copy; 2024 SAN RIO BASKETBALL CLUB. ALL RIGHTS RESERVED.
                    </div>
                </div>
            </footer>
        </div>
    )
}
