import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Plus, Image as ImageIcon, Trash2, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface Jersey {
    id: number
    name: string
    image: string
    category: 'HOME' | 'AWAY'
}

interface Order {
    id: number
    jerseyName: string
    type: string
    printName: string
    number: string
    size: string
    lowerSize?: string | null
    category?: string
    date: string
    isPaid?: boolean
}

export default function JerseyManagement() {
    const [jerseys, setJerseys] = useState<Jersey[]>([])
    const [orders, setOrders] = useState<Order[]>([])
    const [activeView, setActiveView] = useState<'Jerseys' | 'Orders'>('Jerseys')
    const [isAdding, setIsAdding] = useState(false)
    const [newName, setNewName] = useState("")
    const [newCategory, setNewCategory] = useState<'HOME' | 'AWAY'>('HOME')
    const [newImage, setNewImage] = useState<string | null>(null)

    // Load jerseys from localStorage for now (or backend if we decide to add it)
    useEffect(() => {
        const savedJerseys = localStorage.getItem('jerseys')
        if (savedJerseys) {
            setJerseys(JSON.parse(savedJerseys))
        }

        const savedOrders = localStorage.getItem('jersey_orders')
        if (savedOrders) {
            setOrders(JSON.parse(savedOrders))
        }
    }, [activeView])

    const saveJerseys = (updated: Jersey[]) => {
        setJerseys(updated)
        localStorage.setItem('jerseys', JSON.stringify(updated))
    }

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            const reader = new FileReader()
            reader.onloadend = () => {
                setNewImage(reader.result as string)
            }
            reader.readAsDataURL(file)
        }
    }

    const handleAddJersey = () => {
        if (!newName || !newImage) return

        const newJersey: Jersey = {
            id: Date.now(),
            name: newName,
            image: newImage,
            category: newCategory
        }

        const updated = [...jerseys, newJersey]
        saveJerseys(updated)
        setNewName("")
        setNewImage(null)
        setIsAdding(false)
    }

    const handleDelete = (id: number) => {
        const updated = jerseys.filter(j => j.id !== id)
        saveJerseys(updated)
    }

    const deleteOrder = (id: number) => {
        const updated = orders.filter(o => o.id !== id)
        setOrders(updated)
        localStorage.setItem('jersey_orders', JSON.stringify(updated))
    }

    const togglePaid = (id: number) => {
        const updated = orders.map(o => o.id === id ? { ...o, isPaid: !o.isPaid } : o)
        setOrders(updated)
        localStorage.setItem('jersey_orders', JSON.stringify(updated))
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex flex-col sm:flex-row gap-4 md:gap-8 items-start sm:items-end w-full md:w-auto">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-black italic uppercase tracking-tighter">Jersey Management</h1>
                        <p className="text-gray-500 font-medium text-sm md:text-base">Manage jerseys and view customer orders.</p>
                    </div>

                    <div className="flex bg-white/5 p-1 rounded-2xl border border-white/5 w-full sm:w-auto shadow-inner overflow-x-auto overflow-y-hidden">
                        <Button
                            variant="ghost"
                            onClick={() => setActiveView('Jerseys')}
                            className={`flex-1 sm:flex-none px-4 md:px-6 py-2 md:py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all h-auto whitespace-nowrap ${activeView === 'Jerseys' ? 'bg-red-600 text-white shadow-lg hover:bg-red-700 hover:text-white' : 'text-gray-500 hover:text-white hover:bg-white/10'}`}
                        >
                            Catalog
                        </Button>
                        <Button
                            variant="ghost"
                            onClick={() => setActiveView('Orders')}
                            className={`flex-1 sm:flex-none px-4 md:px-6 py-2 md:py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all h-auto whitespace-nowrap ${activeView === 'Orders' ? 'bg-red-600 text-white shadow-lg hover:bg-red-700 hover:text-white' : 'text-gray-500 hover:text-white hover:bg-white/10'}`}
                        >
                            Orders {orders.length > 0 && <span className="ml-1 bg-white/20 px-1.5 py-0.5 rounded-md text-[8px]">{orders.length}</span>}
                        </Button>
                    </div>
                </div>

                {activeView === 'Jerseys' && (
                    <Button
                        onClick={() => setIsAdding(true)}
                        className="w-full md:w-auto flex justify-center items-center gap-2 px-8 py-4 md:py-7 h-auto bg-red-600 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-red-700 transition-all shadow-[0_0_30px_rgba(220,38,38,0.3)] shrink-0"
                    >
                        <Plus size={18} />
                        Add Jersey
                    </Button>
                )}
            </div>

            {activeView === 'Jerseys' ? (
                /* Jersey Grid */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {jerseys.length === 0 ? (
                        <div className="col-span-full py-20 border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center text-gray-700">
                            <ImageIcon size={48} className="mb-4 opacity-20" />
                            <p className="font-black uppercase tracking-widest italic">No Jerseys Added Yet</p>
                        </div>
                    ) : (
                        jerseys.map((jersey) => (
                            <motion.div
                                key={jersey.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden group relative"
                            >
                                <div className="aspect-[3/4] overflow-hidden">
                                    <img
                                        src={jersey.image}
                                        alt={jersey.name}
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    />
                                </div>
                                <div className="p-6 bg-gradient-to-t from-black via-black/50 to-transparent absolute inset-x-0 bottom-0">
                                    <h3 className="text-lg font-black italic uppercase tracking-tight">{jersey.name}</h3>
                                    <button
                                        onClick={() => handleDelete(jersey.id)}
                                        className="absolute top-6 right-6 p-3 bg-red-600/10 text-red-500 rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600 hover:text-white"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            ) : (
                /* Orders List View */
                <div className="space-y-12">
                    {Array.from(new Set(orders.map(o => o.jerseyName))).length === 0 ? (
                        <div className="py-20 border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center text-gray-700">
                            <ImageIcon size={48} className="mb-4 opacity-20" />
                            <p className="font-black uppercase tracking-widest italic">No Orders Yet</p>
                        </div>
                    ) : (
                        Array.from(new Set(orders.map(o => o.jerseyName))).map(jerseyName => (
                            <div key={jerseyName} className="space-y-6">
                                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
                                    <h2 className="text-xl sm:text-2xl font-black italic uppercase tracking-tight text-red-500">{jerseyName}</h2>
                                    <div className="hidden sm:block h-[1px] flex-grow bg-white/5" />
                                    <span className="text-[10px] sm:text-[10px] font-black text-gray-600 uppercase tracking-widest whitespace-nowrap">
                                        {orders.filter(o => o.jerseyName === jerseyName).length} Order(s)
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 gap-4">
                                    {orders
                                        .filter(o => o.jerseyName === jerseyName)
                                        .map((order) => (
                                            <div key={order.id} className={`rounded-2xl p-4 md:p-6 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6 group transition-all border ${order.isPaid
                                                ? 'bg-gradient-to-r from-green-600/20 via-green-600/5 to-transparent border-green-500/30'
                                                : 'bg-white/5 border-white/10 hover:border-red-500/30'}`}>
                                                <div className="flex items-center justify-between w-full xl:w-auto gap-4 md:gap-8">
                                                    <div>
                                                        <p className="text-[8px] font-black text-gray-600 uppercase tracking-[0.2em] mb-1">Print Name</p>
                                                        <p className="text-lg font-black italic uppercase text-white tracking-tight">{order.printName}</p>
                                                    </div>
                                                    <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center border border-white/10 group-hover:border-red-500/30 transition-colors shrink-0">
                                                        <p className="text-xl font-black text-red-500">{order.number}</p>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap md:flex-nowrap items-center gap-6 md:gap-12 w-full xl:w-auto">
                                                    <div className="w-[calc(50%-12px)] md:w-auto">
                                                        <p className="text-[8px] font-black text-gray-600 uppercase tracking-[0.2em] mb-1">Type</p>
                                                        <span className="inline-block px-3 py-1 bg-red-600/10 text-red-500 border border-red-500/20 rounded-md text-[10px] font-black uppercase tracking-wider text-center">
                                                            {order.type}
                                                        </span>
                                                    </div>
                                                    <div className="w-[calc(50%-12px)] md:w-auto">
                                                        <p className="text-[8px] font-black text-gray-600 uppercase tracking-[0.2em] mb-1">Size</p>
                                                        <div className="flex flex-col">
                                                            <p className="text-sm font-black text-white">
                                                                {order.type === 'SET' ? `U: ${order.size}` : order.size}
                                                            </p>
                                                            {order.type === 'SET' && order.lowerSize && (
                                                                <p className="text-sm font-black text-gray-400">L: {order.lowerSize}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="w-full md:w-auto flex-grow">
                                                        <p className="text-[8px] font-black text-gray-600 uppercase tracking-[0.2em] mb-1">Date</p>
                                                        <p className="text-sm font-black text-gray-400">{order.date}</p>
                                                    </div>
                                                    <div className="flex items-center gap-2 w-full md:w-auto justify-end mt-2 md:mt-0 pt-4 md:pt-0 border-t md:border-0 border-white/5">
                                                        <button
                                                            disabled={order.isPaid}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                togglePaid(order.id);
                                                            }}
                                                            className={`flex-1 md:flex-none px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all h-auto border relative z-50 text-center ${order.isPaid
                                                                ? 'bg-green-600 border-green-600 text-white shadow-[0_0_20px_rgba(34,197,94,0.3)] cursor-default'
                                                                : 'bg-white/5 border-white/10 text-gray-500 hover:text-white hover:bg-white/10 cursor-pointer'}`}
                                                        >
                                                            {order.isPaid ? 'Paid' : 'Mark Paid'}
                                                        </button>
                                                        <button
                                                            onClick={() => deleteOrder(order.id)}
                                                            className="p-3 bg-red-600/10 text-red-500 rounded-xl md:opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600 hover:text-white shrink-0"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            <Dialog open={isAdding} onOpenChange={setIsAdding}>
                <DialogContent className="max-w-[calc(100vw-2rem)] md:max-w-lg bg-[#0a0a0a] border-white/10 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-10 shadow-2xl overflow-hidden">
                    <DialogHeader className="mb-6 md:mb-8">
                        <DialogTitle className="text-2xl md:text-3xl font-black italic uppercase tracking-tighter text-white">Add New Jersey</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <Label className="block text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-4">Jersey Name</Label>
                            <Input
                                type="text"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                placeholder="e.g. Home Kit 2026"
                                className="bg-white/5 border-white/10 rounded-2xl py-7 px-6 text-sm font-bold text-white"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="block text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-4">Category</Label>
                            <div className="flex gap-4">
                                {['HOME', 'AWAY'].map((cat) => (
                                    <Button
                                        key={cat}
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setNewCategory(cat as 'HOME' | 'AWAY')}
                                        className={`flex-grow py-6 h-auto rounded-xl text-xs font-black transition-all border ${newCategory === cat
                                            ? 'bg-red-600 border-red-600 text-white shadow-lg hover:bg-red-700 hover:border-red-700 hover:text-white'
                                            : 'bg-white/5 border-white/10 text-gray-500 hover:border-white/20 hover:bg-white/10 hover:text-white'}`}
                                    >
                                        {cat}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="block text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-4">Jersey Image</Label>
                            <div className="relative group">
                                <input
                                    type="file"
                                    onChange={handleImageChange}
                                    accept="image/*"
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                />
                                <div className={`w-full aspect-video rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center overflow-hidden ${newImage ? 'border-red-500/50' : 'border-white/10 group-hover:border-white/20'}`}>
                                    {newImage ? (
                                        <img src={newImage} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <>
                                            <Upload size={32} className="text-gray-500 mb-2" />
                                            <p className="text-xs font-black uppercase tracking-widest text-gray-500">Click to upload image</p>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        <Button
                            onClick={handleAddJersey}
                            disabled={!newName || !newImage}
                            className="w-full py-8 h-auto bg-red-600 rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:bg-red-700 transition-all shadow-[0_0_30px_rgba(220,38,38,0.3)] disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                        >
                            Save Jersey
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
