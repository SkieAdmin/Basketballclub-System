import { useState, useEffect } from 'react'
import {
    ChevronLeft,
    ChevronRight,
    Calendar as CalendarIcon,
    Clock,
    MapPin,
    Plus,
    Trash2,
    Edit2,
    Trophy
} from 'lucide-react'

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    format,
    addMonths,
    subMonths,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    isSameMonth,
    isSameDay,
    eachDayOfInterval
} from 'date-fns'

interface Schedule {
    id: number
    title: string
    date: string
    time: string
    venue: string
    game_type: string
    home_score?: number | null
    away_score?: number | null
    home_team_name?: string
    away_team_name?: string
}

export default function ScheduleManagement() {
    const [currentMonth, setCurrentMonth] = useState(new Date())
    const [selectedDate, setSelectedDate] = useState(new Date())
    const [schedules, setSchedules] = useState<Schedule[]>([])
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [loading, setLoading] = useState(true)

    const [teams, setTeams] = useState<any[]>([])
    const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null)
    const [isResultModalOpen, setIsResultModalOpen] = useState(false)
    const [selectedScheduleForResult, setSelectedScheduleForResult] = useState<Schedule | null>(null)
    const [resultForm, setResultForm] = useState({ home_score: '', away_score: '' })

    const [formData, setFormData] = useState({
        title: "",
        date: format(new Date(), 'yyyy-MM-dd'),
        time: "18:00:00",
        venue: "",
        game_type: "League",
        home_team: "" as string | number,
        away_team: "" as string | number,
        home_team_name: "",
        away_team_name: ""
    })

    const fetchSchedules = async () => {
        try {
            const res = await fetch('/api/schedules/')
            const data = await res.json()
            setSchedules(data)
        } catch (error) {
            console.error("Failed to fetch schedules:", error)
        }
    }

    const fetchTeams = async () => {
        try {
            const res = await fetch('/api/teams/')
            const data = await res.json()
            setTeams(data)
        } catch (error) {
            console.error("Failed to fetch teams:", error)
        }
    }

    useEffect(() => {
        const loadData = async () => {
            setLoading(true)
            await Promise.all([fetchSchedules(), fetchTeams()])
            setLoading(false)
        }
        loadData()
    }, [])

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1))
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1))

    const monthStart = startOfMonth(currentMonth)
    const monthEnd = endOfMonth(monthStart)
    const startDate = startOfWeek(monthStart)
    const endDate = endOfWeek(monthEnd)

    const calendarDays = eachDayOfInterval({
        start: startDate,
        end: endDate,
    })

    const handleEdit = (schedule: any) => {
        setEditingSchedule(schedule)
        setFormData({
            title: schedule.title,
            date: schedule.date,
            time: schedule.time,
            venue: schedule.venue,
            game_type: schedule.game_type,
            home_team: schedule.home_team || "",
            away_team: schedule.away_team || "",
            home_team_name: schedule.home_team_name || "",
            away_team_name: schedule.away_team_name || ""
        })
        setIsModalOpen(true)
    }

    const schedulesOnSelectedDate = schedules.filter(s =>
        isSameDay(new Date(s.date), selectedDate)
    )

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const token = localStorage.getItem('lsxb_token')
            const method = editingSchedule ? 'PUT' : 'POST'
            const url = editingSchedule
                ? `/api/schedules/${editingSchedule.id}/`
                : '/api/schedules/'

            const res = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            })

            if (res.ok) {
                await fetchSchedules()
                setIsModalOpen(false)
                setEditingSchedule(null)
                setFormData({
                    title: "",
                    date: format(selectedDate, 'yyyy-MM-dd'),
                    time: "18:00:00",
                    venue: "",
                    game_type: "League",
                    home_team: "",
                    away_team: "",
                    home_team_name: "",
                    away_team_name: ""
                })
            } else {
                alert("Failed to save schedule. Ensure you are logged in.")
            }
        } catch (error) {
            console.error("Save failed:", error)
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm("Delete this schedule?")) return
        try {
            const token = localStorage.getItem('lsxb_token')
            const res = await fetch(`/api/schedules/${id}/`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
            if (res.ok) {
                setSchedules(schedules.filter(s => s.id !== id))
            }
        } catch (error) {
            console.error("Delete failed:", error)
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-12 h-12 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
                <p className="text-gray-500 font-black uppercase tracking-[0.3em] italic text-xs">Loading Arena Schedule...</p>
            </div>
        )
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter uppercase mb-2">Arena Scheduler</h1>
                    <p className="text-gray-500 text-sm font-medium">Coordinate upcoming events and matches.</p>
                </div>

                <Button
                    onClick={() => {
                        setFormData({
                            title: "",
                            date: format(selectedDate, 'yyyy-MM-dd'),
                            time: "18:00:00",
                            venue: "",
                            game_type: "League",
                            home_team: "",
                            away_team: "",
                            home_team_name: "",
                            away_team_name: ""
                        })
                        setIsModalOpen(true)
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white px-8 py-7 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 shadow-[0_0_40px_rgba(220,38,38,0.3)] transition-all active:scale-95 h-auto"
                >
                    <Plus size={18} />
                    Create Schedule
                </Button>
            </div>

            <div className="grid lg:grid-cols-12 gap-8">
                {/* Calendar View */}
                <div className="lg:col-span-8">
                    <div className="bg-white/[0.03] border border-white/5 rounded-[2.5rem] p-8">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="font-black uppercase tracking-widest text-sm text-gray-400">{format(currentMonth, 'MMMM yyyy')}</h3>
                            <div className="flex gap-2">
                                <button onClick={prevMonth} className="p-2 hover:bg-white/5 rounded-lg transition-colors"><ChevronLeft size={20} /></button>
                                <button onClick={nextMonth} className="p-2 hover:bg-white/5 rounded-lg transition-colors"><ChevronRight size={20} /></button>
                            </div>
                        </div>

                        <div className="grid grid-cols-7 mb-4">
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                <div key={day} className="text-center text-[10px] font-black uppercase tracking-widest text-gray-700 py-2">{day}</div>
                            ))}
                        </div>

                        <div className="grid grid-cols-7 gap-2">
                            {calendarDays.map((day) => {
                                const hasGame = schedules.some(s => isSameDay(new Date(s.date), day))
                                const isSelected = isSameDay(day, selectedDate)
                                const isCurrentMonth = isSameMonth(day, monthStart)

                                return (
                                    <button
                                        key={day.toString()}
                                        onClick={() => setSelectedDate(day)}
                                        className={`
                                            aspect-square flex flex-col items-center justify-center rounded-xl transition-all
                                            ${!isCurrentMonth ? 'opacity-10' : 'opacity-100'}
                                            ${isSelected ? 'bg-red-600 shadow-[0_0_20px_rgba(220,38,38,0.3)] text-white' : 'bg-white/[0.02] hover:bg-white/5 border border-white/5 text-gray-500'}
                                        `}
                                    >
                                        <span className="text-xs font-black">{format(day, 'd')}</span>
                                        {hasGame && (
                                            <div className={`w-1 h-1 rounded-full mt-1 ${isSelected ? 'bg-white' : 'bg-red-500'}`} />
                                        )}
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                </div>

                {/* Daily Schedule */}
                <div className="lg:col-span-4">
                    <div className="bg-white/[0.03] border border-white/5 rounded-[2.5rem] p-8 h-full min-h-[400px]">
                        <div className="flex items-center gap-3 mb-8">
                            <CalendarIcon className="text-red-500" size={20} />
                            <h3 className="font-black uppercase tracking-widest text-xs">{format(selectedDate, 'EEEE, MMM do')}</h3>
                        </div>

                        <div className="space-y-4">
                            {schedulesOnSelectedDate.length > 0 ? (
                                schedulesOnSelectedDate.map(schedule => (
                                    <div key={schedule.id} className="group relative bg-[#0c0c0c] border border-white/5 rounded-2xl p-6 transition-all hover:border-red-500/30">
                                        <div className="flex items-center justify-between mb-4">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-red-500">{schedule.game_type}</span>
                                            <div className="flex items-center gap-2 transition-all">
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={() => handleEdit(schedule)}
                                                        className="p-2 text-gray-500 hover:text-white transition-all bg-white/5 rounded-lg border border-white/5"
                                                        title="Edit Schedule"
                                                    >
                                                        <Edit2 size={14} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(schedule.id)}
                                                        className="p-2 text-gray-500 hover:text-red-500 transition-all bg-white/5 rounded-lg border border-white/5"
                                                        title="Delete Schedule"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => {
                                                        setSelectedScheduleForResult(schedule)
                                                        setResultForm({
                                                            home_score: schedule.home_score?.toString() || '',
                                                            away_score: schedule.away_score?.toString() || ''
                                                        })
                                                        setIsResultModalOpen(true)
                                                    }}
                                                    className="px-3 py-1.5 h-auto bg-yellow-500 hover:bg-yellow-400 text-black border-none rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(234,179,8,0.3)]"
                                                >
                                                    <Trophy size={12} />
                                                    Result
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="mb-4">
                                            <h4 className="text-sm font-black uppercase tracking-tighter leading-tight">{schedule.title}</h4>
                                        </div>
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between bg-white/[0.02] border border-white/5 rounded-xl p-3">
                                                <div className="flex flex-col items-center gap-1 w-[40%] text-center">
                                                    <span className="text-[8px] font-black text-red-500 uppercase tracking-widest">Home</span>
                                                    <span className="text-[10px] font-black text-white truncate w-full">{schedule.home_team_name || 'TBD'}</span>
                                                </div>
                                                <div className="px-2 py-1 bg-white/5 rounded text-[8px] font-black text-gray-500">VS</div>
                                                <div className="flex flex-col items-center gap-1 w-[40%] text-center">
                                                    <span className="text-[8px] font-black text-red-500 uppercase tracking-widest">Away</span>
                                                    <span className="text-[10px] font-black text-white truncate w-full">{schedule.away_team_name || 'TBD'}</span>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2 text-gray-500">
                                                    <Clock size={12} />
                                                    <span className="text-[10px] font-bold uppercase tracking-widest">
                                                        {new Date(`2000-01-01T${schedule.time}`).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 text-gray-500">
                                                    <MapPin size={12} />
                                                    <span className="text-[10px] font-bold uppercase tracking-widest truncate">{schedule.venue}</span>
                                                </div>
                                            </div>

                                            {(schedule.home_score !== null && schedule.away_score !== null && schedule.home_score !== undefined && schedule.away_score !== undefined) && (
                                                <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-center gap-4">
                                                    <div className="text-center">
                                                        <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest mb-1">Final Score</p>
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-xl font-black italic text-white">{schedule.home_score}</span>
                                                            <span className="text-[10px] font-black text-red-500 opacity-50">VS</span>
                                                            <span className="text-xl font-black italic text-white">{schedule.away_score}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="flex flex-col items-center justify-center py-20 text-center opacity-30 grayscale">
                                    <CalendarIcon size={40} className="mb-4" />
                                    <p className="text-[10px] font-black uppercase tracking-widest">No Events Scheduled</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-2xl bg-[#0c0c0c] border-white/10 rounded-[3rem] p-10 overflow-hidden shadow-2xl">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-600 to-red-900" />

                    <DialogHeader className="mb-6">
                        <DialogTitle className="text-2xl font-black uppercase italic tracking-tight">
                            {editingSchedule ? 'Edit Schedule' : 'Schedule New'}
                        </DialogTitle>
                        <p className="text-gray-500 text-xs font-medium uppercase tracking-widest mt-1">{format(new Date(formData.date), 'MMMM do, yyyy')}</p>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Team Selection UI with Typing Capability */}
                        <div className="grid grid-cols-11 items-center gap-2">
                            <div className="col-span-12 mb-4 bg-red-600/5 border border-red-600/20 p-4 rounded-2xl text-center">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-red-500">Search or Type Team Names Below</p>
                            </div>

                            <div className="col-span-5 space-y-3">
                                <Label className="block text-[10px] font-black uppercase tracking-widest text-red-500 text-center">Home Team</Label>
                                <div className="relative group">
                                    <Input
                                        list="teams-list"
                                        value={formData.home_team_name || ""}
                                        onChange={e => {
                                            const selectedTeam = teams.find(t => t.name === e.target.value)
                                            setFormData({
                                                ...formData,
                                                home_team_name: e.target.value,
                                                home_team: selectedTeam ? selectedTeam.id : ""
                                            })
                                        }}
                                        placeholder="TYPE OR PICK"
                                        className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-10 px-4 text-xs font-black uppercase tracking-widest text-white text-center focus:border-red-600 transition-all outline-none h-auto"
                                    />
                                </div>
                            </div>

                            <div className="col-span-1 flex justify-center">
                                <div className="w-10 h-10 bg-white/5 rounded-xl border border-white/10 flex items-center justify-center">
                                    <span className="text-[10px] font-black italic text-gray-500">VS</span>
                                </div>
                            </div>

                            <div className="col-span-5 space-y-3">
                                <Label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 text-center">Away Team</Label>
                                <div className="relative group">
                                    <Input
                                        list="teams-list"
                                        value={formData.away_team_name || ""}
                                        onChange={e => {
                                            const selectedTeam = teams.find(t => t.name === e.target.value)
                                            setFormData({
                                                ...formData,
                                                away_team_name: e.target.value,
                                                away_team: selectedTeam ? selectedTeam.id : ""
                                            })
                                        }}
                                        placeholder="TYPE OR PICK"
                                        className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-10 px-4 text-xs font-black uppercase tracking-widest text-white text-center focus:border-red-600 transition-all outline-none h-auto"
                                    />
                                </div>
                            </div>

                            <datalist id="teams-list">
                                {teams.map(team => (
                                    <option key={team.id} value={team.name} />
                                ))}
                            </datalist>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Match / Event Title</Label>
                                <Input
                                    type="text"
                                    placeholder="e.g. Gators vs Bulldogs or Training Session"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    required
                                    className="bg-white/[0.02] border-white/10 rounded-2xl py-7 px-6 text-sm font-bold transition-all text-white"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Game Time</Label>
                                    <Input
                                        type="time"
                                        value={formData.time}
                                        onChange={e => setFormData({ ...formData, time: e.target.value })}
                                        required
                                        className="bg-white/[0.02] border-white/10 rounded-2xl py-7 px-6 text-sm font-bold transition-all [color-scheme:dark] text-white"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Category</Label>
                                    <select
                                        value={formData.game_type}
                                        onChange={e => setFormData({ ...formData, game_type: e.target.value })}
                                        className="w-full h-[60px] bg-[#0c0c0c] border border-white/10 rounded-2xl px-6 text-sm font-bold focus:border-red-500/50 transition-all text-white outline-none"
                                    >
                                        <option value="League">League</option>
                                        <option value="Tune up">Tune up</option>
                                        <option value="pasingot">pasingot</option>
                                        <option value="Training">Training</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Venue / Location</Label>
                                <div className="relative">
                                    <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-600 z-10" size={16} />
                                    <Input
                                        type="text"
                                        placeholder="e.g. West Arena Court A"
                                        value={formData.venue}
                                        onChange={e => setFormData({ ...formData, venue: e.target.value })}
                                        required
                                        className="bg-white/[0.02] border-white/10 rounded-2xl py-7 pl-14 pr-6 text-sm font-bold transition-all text-white"
                                    />
                                </div>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="w-full bg-red-600 hover:bg-red-700 text-white py-8 h-auto rounded-2xl font-black text-xs uppercase tracking-[0.3em] shadow-[0_0_40px_rgba(220,38,38,0.3)] transition-all active:scale-95 mt-4"
                        >
                            {editingSchedule ? 'Update Schedule' : 'Confirm Schedule'}
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>
            <Dialog open={isResultModalOpen} onOpenChange={setIsResultModalOpen}>
                <DialogContent className="max-w-md bg-[#0c0c0c] border-white/10 rounded-[3rem] p-10 overflow-hidden shadow-2xl">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-500 to-yellow-900" />

                    <DialogHeader className="mb-6">
                        <DialogTitle className="text-2xl font-black uppercase italic tracking-tight">Post Result</DialogTitle>
                        <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mt-1">{selectedScheduleForResult?.title}</p>
                    </DialogHeader>

                    {selectedScheduleForResult && (
                        <form onSubmit={async (e) => {
                            e.preventDefault()
                            try {
                                const token = localStorage.getItem('lsxb_token')
                                const res = await fetch(`/api/schedules/${selectedScheduleForResult.id}/`, {
                                    method: 'PATCH',
                                    headers: {
                                        'Content-Type': 'application/json',
                                        'Authorization': `Bearer ${token}`
                                    },
                                    body: JSON.stringify({
                                        home_score: resultForm.home_score === '' ? null : parseInt(resultForm.home_score),
                                        away_score: resultForm.away_score === '' ? null : parseInt(resultForm.away_score)
                                    })
                                })

                                if (res.ok) {
                                    await fetchSchedules()
                                    setIsResultModalOpen(false)
                                } else {
                                    alert("Failed to save result. Please ensure you are logged in.")
                                }
                            } catch (error) {
                                console.error("Result save failed:", error)
                                alert("Connection error.")
                            }
                        }} className="space-y-8">
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-4 text-center">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 truncate px-2 block">{selectedScheduleForResult.home_team_name || 'Home Team'}</Label>
                                    <Input
                                        type="number"
                                        value={resultForm.home_score}
                                        onChange={e => setResultForm({ ...resultForm, home_score: e.target.value })}
                                        className="bg-white/[0.02] border-white/10 rounded-2xl h-24 text-center text-5xl font-black italic focus:border-yellow-500/50 transition-all p-0 text-white"
                                        placeholder="0"
                                    />
                                </div>
                                <div className="space-y-4 text-center">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 truncate px-2 block">{selectedScheduleForResult.away_team_name || 'Away Team'}</Label>
                                    <Input
                                        type="number"
                                        value={resultForm.away_score}
                                        onChange={e => setResultForm({ ...resultForm, away_score: e.target.value })}
                                        className="bg-white/[0.02] border-white/10 rounded-2xl h-24 text-center text-5xl font-black italic focus:border-yellow-500/50 transition-all p-0 text-white"
                                        placeholder="0"
                                    />
                                </div>
                            </div>

                            <Button
                                type="submit"
                                className="w-full bg-yellow-500 hover:bg-yellow-600 text-black py-8 h-auto rounded-2xl font-black text-xs uppercase tracking-[0.3em] shadow-[0_0_40px_rgba(234,179,8,0.2)] transition-all active:scale-95"
                            >
                                Save Final Score
                            </Button>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
