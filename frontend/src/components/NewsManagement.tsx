import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    Check,
    Upload,
    Camera,
    Newspaper,
    Star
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
import { Textarea } from "@/components/ui/textarea"

export interface News {
    id: number
    title: string
    category: string
    summary: string
    description: string
    image: string
    date: string
    is_main: boolean
    created_at: string
}

export default function NewsManagement() {
    const [news, setNews] = useState<News[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingNews, setEditingNews] = useState<News | null>(null)

    const fetchNews = async () => {
        setLoading(true)
        try {
            const response = await fetch('/api/news/')
            const data = await response.json()
            setNews(data)
        } catch (error) {
            console.error("Failed to fetch news:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchNews()
    }, [])

    const [formData, setFormData] = useState({
        title: "",
        category: "LATEST NEWS",
        summary: "",
        description: "",
        image: "",
        date: "",
        is_main: false
    })

    const filteredNews = news.filter(n =>
        n.title.toLowerCase().includes(search.toLowerCase()) ||
        n.category.toLowerCase().includes(search.toLowerCase())
    )

    const handleOpenModal = (article?: News) => {
        if (article) {
            setEditingNews(article)
            setFormData({
                title: article.title,
                category: article.category,
                summary: article.summary,
                description: article.description || "",
                image: article.image || "",
                date: article.date,
                is_main: article.is_main
            })
        } else {
            setEditingNews(null)
            setFormData({
                title: "",
                category: "LATEST NEWS",
                summary: "",
                description: "",
                image: "",
                date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
                is_main: false
            })
        }
        setIsModalOpen(true)
    }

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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const token = localStorage.getItem('lsxb_token')
            const method = editingNews ? 'PUT' : 'POST'
            const url = editingNews
                ? `/api/news/${editingNews.id}/`
                : '/api/news/'

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            })

            if (res.ok) {
                fetchNews()
                setIsModalOpen(false)
            } else {
                alert("Operation failed. check credentials.")
            }
        } catch (error) {
            console.error("Save failed:", error)
        }
    }

    const handleDelete = async (id: number) => {
        if (confirm("Delete this article?")) {
            try {
                const token = localStorage.getItem('lsxb_token')
                const res = await fetch(`/api/news/${id}/`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                })
                if (res.ok) {
                    setNews(news.filter(n => n.id !== id))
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
                    <h1 className="text-4xl font-black italic tracking-tighter uppercase mb-2 text-white">News Management</h1>
                    <p className="text-gray-500 text-sm font-medium">Create and manage league announcements and stories.</p>
                </div>

                <Button
                    onClick={() => handleOpenModal()}
                    className="bg-red-600 hover:bg-red-700 text-white px-8 py-7 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 shadow-[0_0_40px_rgba(220,38,38,0.3)] transition-all active:scale-95 h-auto"
                >
                    <Plus size={18} />
                    Create Article
                </Button>
            </div>

            <div className="relative group max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors z-10" size={18} />
                <Input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search articles..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-6 pl-12 pr-4 text-sm focus:border-red-500/50 transition-all font-bold text-white"
                />
            </div>

            <div className="grid grid-cols-1 gap-6">
                <AnimatePresence mode="popLayout">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <div className="w-10 h-10 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
                        </div>
                    ) : filteredNews.map((article) => (
                        <motion.div
                            layout
                            key={article.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col md:flex-row gap-6 hover:border-white/20 transition-all group"
                        >
                            <div className="w-full md:w-56 h-40 rounded-2xl bg-black overflow-hidden border border-white/5 flex-shrink-0">
                                {article.image ? (
                                    <img src={article.image} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-800">
                                        <Newspaper size={40} />
                                    </div>
                                )}
                            </div>

                            <div className="flex-grow space-y-3">
                                <div className="flex items-center gap-3">
                                    <span className="text-[9px] font-black text-red-600 uppercase tracking-widest px-2 py-1 bg-red-600/10 rounded">{article.category}</span>
                                    {article.is_main && (
                                        <span className="text-[9px] font-black text-yellow-500 uppercase tracking-widest px-2 py-1 bg-yellow-500/10 rounded flex items-center gap-1">
                                            <Star size={10} fill="currentColor" /> Main Story
                                        </span>
                                    )}
                                    <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">{article.date}</span>
                                </div>
                                <h3 className="text-xl font-black italic uppercase tracking-tighter text-white">{article.title}</h3>
                                <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed font-medium">{article.summary}</p>
                            </div>

                            <div className="flex md:flex-col gap-2 justify-center">
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => handleOpenModal(article)}
                                    className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white transition-all border-none h-12 w-12"
                                >
                                    <Edit2 size={18} />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => handleDelete(article.id)}
                                    className="p-3 bg-white/5 hover:bg-red-500/20 rounded-xl text-gray-400 hover:text-red-500 transition-all border-none h-12 w-12"
                                >
                                    <Trash2 size={18} />
                                </Button>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-3xl bg-[#0a0a0a] border-white/10 rounded-[3rem] shadow-2xl p-10 overflow-y-auto max-h-[90vh]">
                    <DialogHeader className="mb-8">
                        <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter text-white">
                            {editingNews ? "Edit Article" : "Write Article"}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Headline</Label>
                                <Input
                                    required
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    className="bg-white/5 border-white/10 rounded-2xl py-7 px-6 text-sm font-bold text-white focus:border-red-500/50 transition-all"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Category</Label>
                                    <Input
                                        value={formData.category}
                                        onChange={e => setFormData({ ...formData, category: e.target.value })}
                                        className="bg-white/5 border-white/10 rounded-2xl py-7 px-6 text-sm font-bold text-white focus:border-red-500/50 transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Display Date</Label>
                                    <Input
                                        value={formData.date}
                                        onChange={e => setFormData({ ...formData, date: e.target.value })}
                                        className="bg-white/5 border-white/10 rounded-2xl py-7 px-6 text-sm font-bold text-white focus:border-red-500/50 transition-all"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Hero Image</Label>
                                <div className="relative group/img aspect-video rounded-3xl bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center">
                                    {formData.image ? (
                                        <img src={formData.image} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <Camera className="text-gray-800" size={32} />
                                    )}
                                    <label className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 flex flex-col items-center justify-center cursor-pointer transition-all">
                                        <Upload className="text-white mb-2" size={24} />
                                        <span className="text-[9px] font-black uppercase text-white">Upload Media</span>
                                        <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                                    </label>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 bg-white/5 p-6 rounded-2xl border border-white/10">
                                <input
                                    type="checkbox"
                                    checked={formData.is_main}
                                    onChange={e => setFormData({ ...formData, is_main: e.target.checked })}
                                    className="w-5 h-5 rounded accent-red-600"
                                    id="is_main"
                                />
                                <Label htmlFor="is_main" className="text-xs font-black uppercase tracking-widest cursor-pointer text-white">Featured (Main Story)</Label>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Catchy Summary</Label>
                                <Textarea
                                    required
                                    rows={3}
                                    value={formData.summary}
                                    onChange={e => setFormData({ ...formData, summary: e.target.value })}
                                    className="bg-white/5 border-white/10 rounded-2xl p-6 text-sm font-bold resize-none text-white focus:border-red-500/50 transition-all"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Full Content</Label>
                                <div className="p-[1px] rounded-2xl bg-gradient-to-b from-white/10 to-transparent">
                                    <Textarea
                                        rows={10}
                                        value={formData.description}
                                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="Write the full story here..."
                                        className="w-full bg-[#050505] border-none rounded-2xl p-6 text-sm font-bold resize-none min-h-[250px] text-white focus:ring-0"
                                    />
                                </div>
                            </div>

                            <Button
                                type="submit"
                                className="w-full bg-white text-black py-8 h-auto rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-red-600 hover:text-white transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2"
                            >
                                <Check size={18} />
                                {editingNews ? "Update Article" : "Publish to Newsfeed"}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}
