import { motion } from "framer-motion"
import { Link } from "react-router-dom"
import { ArrowLeft, Newspaper, X } from "lucide-react"
import logo from "@/assets/images/team/logo2.png"
import { useState, useEffect } from "react"
import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog"

export interface NewsArticle {
    id: number
    title: string
    category: string
    summary: string
    description: string
    image: string
    date: string
    is_main: boolean
}

export default function NewsPage() {
    const [news, setNews] = useState<NewsArticle[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null)
    const [expandedMain, setExpandedMain] = useState(false)

    useEffect(() => {
        const fetchNews = async () => {
            try {
                const res = await fetch('/api/news/')
                const data = await res.json()
                setNews(data)
            } catch (e) {
                console.error("Fetch failed", e)
            } finally {
                setLoading(false)
            }
        }
        fetchNews()
    }, [])

    const mainArticle = news.find(a => a.is_main) || news[0]
    const sideArticles = news.filter(a => a.id !== mainArticle?.id).slice(0, 3)
    const otherArticles = news.filter(a => !sideArticles.some(s => s.id === a.id) && a.id !== mainArticle?.id)

    if (loading) return (
        <div className="min-h-screen bg-black flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-red-600/20 border-t-red-600 rounded-full animate-spin" />
        </div>
    )

    if (!mainArticle) return (
        <div className="min-h-screen bg-black flex flex-col items-center justify-center text-center p-10">
            <h1 className="text-4xl font-black italic uppercase tracking-tighter mb-4">No Stories Yet</h1>
            <p className="text-gray-500 font-medium">Check back later for league updates.</p>
            <Link to="/" className="mt-8 text-red-600 font-black uppercase text-xs tracking-widest hover:text-white transition-colors">Return Home</Link>
        </div>
    )

    return (
        <div className="min-h-screen bg-black text-white font-sans pb-20 selection:bg-red-600 selection:text-white">
            {/* Header */}
            <nav className="border-b border-white/5 bg-black/80 backdrop-blur-xl sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-3 group">
                        <img src={logo} alt="Logo" className="w-10 h-10 transition-transform group-hover:rotate-12" />
                        <span className="text-xl font-black tracking-tighter italic uppercase">SAN RIO NEWS</span>
                    </Link>
                    <Link to="/" className="text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-all flex items-center gap-2 group">
                        <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Back to Home
                    </Link>
                </div>
            </nav>

            <main className="max-w-6xl mx-auto px-6 pt-12">
                <div className="grid lg:grid-cols-3 gap-12">
                    {/* Main Featured Article (Left 2/3) */}
                    <div className="lg:col-span-2 space-y-8">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="group"
                        >
                            <div className="aspect-[16/9] overflow-hidden rounded-[2rem] mb-8 shadow-2xl border border-white/5 relative">
                                <img
                                    src={mainArticle.image}
                                    alt={mainArticle.title}
                                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
                            </div>
                            <h1 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter leading-[0.9] mb-6 hover:text-red-600 transition-colors cursor-pointer">
                                {mainArticle.title}
                            </h1>
                            <div className="p-1 rounded-[2rem] bg-gradient-to-r from-red-600/20 to-transparent">
                                <p className="text-lg text-gray-400 font-medium leading-relaxed italic border-l-4 border-red-600 pl-8 bg-black/40 py-6 rounded-r-2xl">
                                    {mainArticle.summary}
                                </p>
                            </div>

                            {/* Expandable Content for Main Article */}
                            <motion.div
                                animate={{ height: expandedMain ? "auto" : 0, opacity: expandedMain ? 1 : 0 }}
                                transition={{ duration: 0.5, ease: "easeInOut" }}
                                className="overflow-hidden"
                            >
                                <div className="mt-8 text-gray-300 text-lg leading-relaxed font-medium space-y-4 bg-white/5 p-8 rounded-[2rem] border border-white/10">
                                    {mainArticle.description?.split('\n').map((para: string, i: number) => (
                                        <p key={i}>{para}</p>
                                    ))}
                                </div>
                            </motion.div>

                            <div className="flex items-center justify-between mt-8">
                                <div className="flex items-center gap-4 text-[11px] font-black uppercase tracking-[0.3em] text-gray-600">
                                    <span className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
                                        {mainArticle.date}
                                    </span>
                                </div>

                                <button
                                    onClick={() => setExpandedMain(!expandedMain)}
                                    className="text-[9px] font-black uppercase tracking-[0.2em] bg-white text-black px-6 py-3 rounded-full hover:bg-red-600 hover:text-white transition-all transform active:scale-95 shadow-lg flex items-center gap-2"
                                >
                                    {expandedMain ? "CLOSE" : "READ MORE"}
                                </button>
                            </div>
                        </motion.div>
                    </div>

                    {/* Side Articles (Right 1/3) */}
                    <div className="space-y-12">
                        {sideArticles.map((article: NewsArticle, idx: number) => (
                            <motion.div
                                key={article.id}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="flex gap-6 group cursor-pointer"
                                onClick={() => setSelectedArticle(article)}
                            >
                                <div className="w-32 h-24 flex-shrink-0 overflow-hidden rounded-2xl border border-white/10 shadow-xl bg-white/5">
                                    <img
                                        src={article.image}
                                        alt={article.title}
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <h4 className="text-[9px] font-black text-red-600 uppercase tracking-[0.2em]">{article.category}</h4>
                                    <h3 className="text-sm font-black uppercase italic tracking-tight leading-tight group-hover:text-red-500 transition-colors">
                                        {article.title}
                                    </h3>
                                    <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mt-auto">{article.date}</p>
                                </div>
                            </motion.div>
                        ))}


                    </div>
                </div>

                {/* Bottom Section: Trending or More News */}
                <div className="mt-40 border-t border-white/5 pt-20">
                    <div className="flex items-center justify-between mb-16">
                        <h2 className="text-4xl font-black uppercase italic tracking-tighter">More Headlines</h2>
                        <div className="h-[1px] flex-grow mx-12 bg-white/5" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                        {otherArticles.map((article: NewsArticle) => (
                            <div
                                key={article.id}
                                className="group cursor-pointer"
                                onClick={() => setSelectedArticle(article)}
                            >
                                <div className="aspect-video overflow-hidden rounded-[2rem] mb-6 border border-white/10 shadow-2xl bg-white/5 relative">
                                    {article.image ? (
                                        <img src={article.image} alt="" className="w-full h-full object-cover transition-all duration-700 grayscale group-hover:grayscale-0 group-hover:scale-110" />
                                    ) : (
                                        <div className="w-full h-full bg-black flex items-center justify-center">
                                            <Newspaper size={40} className="text-gray-800" />
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-red-600/0 group-hover:bg-red-600/10 transition-colors" />
                                </div>
                                <h3 className="text-base font-black uppercase italic leading-tight group-hover:text-red-500 transition-all tracking-tight">
                                    {article.title}
                                </h3>
                                <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mt-4">{article.date}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </main>

            {/* Premium Dark Footer */}
            <footer className="mt-60 pt-20 pb-20 border-t border-white/5">
                <div className="max-w-6xl mx-auto px-6 flex flex-col items-center gap-10">
                    <div className="flex items-center gap-4 opacity-20 grayscale hover:opacity-100 hover:grayscale-0 transition-all cursor-crosshair">
                        <img src={logo} alt="" className="w-16 h-16" />
                        <span className="text-3xl font-black italic tracking-tighter uppercase">SAN RIO NEWS ROOM</span>
                    </div>
                    <p className="text-[10px] font-black text-gray-700 uppercase tracking-[0.8em] text-center">
                        © 2026 SAN RIO BASKETBALL CLUB · ALL RIGHTS RESERVED
                    </p>
                </div>
            </footer>

            {/* Article Detail Modal */}
            <Dialog open={!!selectedArticle} onOpenChange={() => setSelectedArticle(null)}>
                <DialogContent className="max-w-4xl bg-[#0a0a0a] border-white/10 rounded-[3rem] shadow-2xl p-0 overflow-hidden outline-none">
                    <div className="max-h-[90vh] overflow-y-auto custom-scrollbar">
                        <div className="relative aspect-video w-full overflow-hidden">
                            <img src={selectedArticle?.image} alt="" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
                            <button
                                onClick={() => setSelectedArticle(null)}
                                className="absolute top-6 right-6 w-10 h-10 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-all z-50"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-10 md:p-14 space-y-8">
                            <div className="space-y-4">
                                <span className="text-[10px] font-black text-red-600 uppercase tracking-[0.3em] px-3 py-1 bg-red-600/10 rounded-full">{selectedArticle?.category}</span>
                                <h2 className="text-2xl md:text-4xl font-black italic uppercase tracking-tighter text-white leading-[0.9]">
                                    {selectedArticle?.title}
                                </h2>
                                <p className="text-[11px] font-black text-gray-600 uppercase tracking-[0.2em]">{selectedArticle?.date}</p>
                            </div>

                            <div className="p-1 rounded-[2rem] bg-gradient-to-r from-red-600/20 to-transparent">
                                <div className="text-lg text-gray-400 font-medium leading-relaxed italic border-l-4 border-red-600 pl-8 bg-black/40 py-6 rounded-r-2xl">
                                    {selectedArticle?.summary}
                                </div>
                            </div>

                            <div className="text-gray-300 text-lg leading-relaxed font-medium space-y-6 pb-10">
                                {selectedArticle?.description?.split('\n').map((para, i) => (
                                    <p key={i}>{para}</p>
                                ))}
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
