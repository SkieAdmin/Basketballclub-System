import { Routes, Route, Link } from "react-router-dom"
import RosterPage from "./components/RosterPage"
import LoginPage from "./components/LoginPage"
import AdminDashboard from "./components/AdminDashboard"
import SchedulePage from "./components/SchedulePage"
import ScoreboardPage from "./components/ScoreboardPage"
import DrafteePage from "./components/DrafteePage"
import NewsPage from "./components/NewsPage"
import StandingsPage from "./components/StandingsPage"
import BallclubOfficerPage from "./components/BallclubOfficerPage"
import AlbumPage from "./components/AlbumPage"
import { motion, AnimatePresence } from "framer-motion"
import { Menu, X, ChevronDown, ShoppingBag, Calendar, Plus, Trophy, ChevronLeft, ChevronRight } from "lucide-react"
import { useState, useEffect, useRef } from "react"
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
import logo from "@/assets/images/team/logo2.png"

import bg1 from "@/assets/images/1.jpg"
import bg2 from "@/assets/images/2.jpg"
import bg3 from "@/assets/images/3.jpg"
import bg4 from "@/assets/images/4.jpg"
import bg5 from "@/assets/images/5.jpg"
import bg6 from "@/assets/images/6.jpg"
import bg7 from "@/assets/images/7.jpg"

import team1 from "@/assets/images/team/fire.png"
import team2 from "@/assets/images/team/water.png"
import team3 from "@/assets/images/team/earth.png"
import team4 from "@/assets/images/team/air.png"
import team5 from "@/assets/images/team/eather1.png"
import team6 from "@/assets/images/team/metal.png"
import team7 from "@/assets/images/team/space.png"
import team8 from "@/assets/images/team/8.jpg"

const BACKGROUND_IMAGES = [bg1, bg2, bg3, bg4, bg5, bg6, bg7]
const TEAM_IMAGES = [team1, team2, team3, team4, team5, team6, team7, team8]

function ScoreboardTicker({ schedules, teams = [], isVisible }: { schedules: any[], teams?: any[], isVisible: boolean }) {
  if (schedules.length === 0) return null;

  const grouped = schedules.reduce((acc: any, s: any) => {
    if (!acc[s.date]) acc[s.date] = [];
    acc[s.date].push(s);
    return acc;
  }, {});

  const dates = Object.keys(grouped).sort();

  const getTeamLogo = (teamName: string, directLogo?: string) => {
    if (directLogo) return directLogo;
    const foundTeam = teams.find(t => t.name.toLowerCase() === teamName?.toLowerCase());
    return foundTeam?.logo || null;
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    return {
      day: dayNames[d.getDay()],
      month: monthNames[d.getMonth()],
      date: d.getDate()
    };
  };

  const formatTime = (timeStr: string) => {
    if (!timeStr) return 'TBD';
    const [h, m] = timeStr.split(':');
    const hours = parseInt(h);
    const suffix = hours >= 12 ? 'PM' : 'AM';
    const h12 = hours % 12 || 12;
    return `${h12}:${m} ${suffix}`;
  };

  const TickerContent = () => (
    <div className="flex gap-4 items-center px-4 shrink-0">
      {dates.map((date) => {
        const dateGames = grouped[date];
        const fmt = formatDate(date);
        return (
          <div key={date} className="flex gap-2 items-center shrink-0">
            {/* Date Sidebar Segment */}
            <div className="flex flex-col items-center justify-center min-w-[60px] h-16 bg-white/5 rounded-lg border border-white/10 mx-1">
              <span className="text-[12px] font-black text-white leading-none uppercase">{fmt.day}</span>
              <span className="text-[9px] font-bold text-gray-500 uppercase mt-1 leading-none">{fmt.month}</span>
              <span className="text-[14px] font-black text-white leading-none mt-1">{fmt.date}</span>
            </div>

            {/* Games Segment */}
            {dateGames.map((game: any) => {
              const homeLogo = getTeamLogo(game.home_team_name, game.home_team_logo);
              const awayLogo = getTeamLogo(game.away_team_name, game.away_team_logo);

              return (
                <Link key={game.id} to="/schedule" className="block">
                  <div className="min-w-[200px] h-16 bg-white/5 border border-white/10 rounded-lg pt-1 pb-3 px-3 flex flex-col justify-between shadow-sm hover:border-red-600/50 hover:bg-white/10 transition-all group/card relative overflow-hidden">
                    <div className="flex items-center justify-between gap-4 mb-1.5">
                      <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest truncate max-w-[120px] group-hover/card:text-white transition-colors">
                        {game.game_type || 'League Match'}
                      </span>
                      <div className="flex items-center gap-2">
                        {game.home_score !== null && game.away_score !== null ? (
                          <span className="text-[9px] font-black text-red-500 uppercase">FINAL</span>
                        ) : (
                          <span className="text-[9px] font-black text-gray-400">{formatTime(game.time)}</span>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-1">
                      {/* Team 1 */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {homeLogo ? (
                            <img src={homeLogo} className="w-4 h-4 object-contain" />
                          ) : (
                            <div className="w-4 h-4 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[7px] font-black text-gray-500">
                              {game.home_team_name?.[0]}
                            </div>
                          )}
                          <span className="text-[11px] font-bold text-gray-300 tracking-tight truncate max-w-[120px] group-hover/card:text-white transition-colors">
                            {game.home_team_name}
                          </span>
                        </div>
                        <span className="text-[11px] font-black text-white italic">
                          {game.home_score !== null ? game.home_score : '0'}
                        </span>
                      </div>
                      {/* Team 2 */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {awayLogo ? (
                            <img src={awayLogo} className="w-4 h-4 object-contain" />
                          ) : (
                            <div className="w-4 h-4 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[7px] font-black text-gray-500">
                              {game.away_team_name?.[0]}
                            </div>
                          )}
                          <span className="text-[11px] font-bold text-gray-300 tracking-tight truncate max-w-[120px] group-hover/card:text-white transition-colors">
                            {game.away_team_name}
                          </span>
                        </div>
                        <span className="text-[11px] font-black text-white italic">
                          {game.away_score !== null ? game.away_score : '0'}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        );
      })}
    </div>
  );

  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 600;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <>
      <div className={`fixed ${isVisible ? 'top-16' : '-top-40'} left-0 right-0 z-40 h-[85px] bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-white/10 flex items-center shadow-2xl transition-all duration-700 select-none group/ticker`}>
        {/* Scroll Buttons */}
        <button
          onClick={() => scroll('left')}
          className="absolute left-4 z-50 p-2 bg-black/50 border border-white/10 rounded-full text-white opacity-0 group-hover/ticker:opacity-100 hover:bg-red-600 transition-all shadow-xl backdrop-blur-md"
        >
          <ChevronLeft size={20} />
        </button>

        <div
          ref={scrollRef}
          className="w-full flex overflow-x-auto scrollbar-hide py-2 px-12 gap-4 items-center scroll-smooth"
        >
          <TickerContent />
        </div>

        <button
          onClick={() => scroll('right')}
          className="absolute right-4 z-50 p-2 bg-black/50 border border-white/10 rounded-full text-white opacity-0 group-hover/ticker:opacity-100 hover:bg-red-600 transition-all shadow-xl backdrop-blur-md"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </>
  );
}


function NewsCarousel() {
  const [news, setNews] = useState<any[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res = await fetch('/api/news/')
        const data = await res.json()
        setNews(data.slice(0, 3)) // Take top 3 for carousel
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchNews()
  }, [])

  useEffect(() => {
    if (news.length === 0) return
    const interval = 3000
    const step = 20
    const totalSteps = interval / step

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setActiveIndex((idx) => (idx + 1) % news.length)
          return 0
        }
        return prev + (100 / totalSteps)
      })
    }, step)

    return () => clearInterval(timer)
  }, [news])

  if (loading || news.length === 0) return null

  const current = news[activeIndex]

  return (
    <section id="news" className="relative w-full aspect-[21/9] min-h-[400px] overflow-hidden bg-[#050505] border-y border-white/5 group/news">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeIndex}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 0.4, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 1 }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${current.image})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#050505]/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 h-full max-w-6xl mx-auto px-6 flex flex-col justify-center gap-6">
        <motion.div
          key={`news-${activeIndex}`}
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-600/10 border border-red-600/30 rounded-full text-[8px] font-black text-red-500 mb-4 tracking-widest uppercase mb-6">
            <div className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse" />
            {current.category}
          </div>
          <h2 className="text-2xl md:text-4xl font-black uppercase italic tracking-tighter mb-4 leading-tight">
            {current.title}
          </h2>
          <p className="text-gray-400 text-base font-medium mb-6 max-w-lg leading-relaxed italic border-l-2 border-red-600 pl-4 line-clamp-2">
            {current.summary}
          </p>
          <Button className="bg-white text-black rounded-xl px-6 py-4 h-auto font-black uppercase tracking-widest text-[9px] hover:bg-red-600 hover:text-white transition-all shadow-xl" asChild>
            <Link to="/news">READ ARTICLE</Link>
          </Button>

          <div className="mt-12">
            <h3 className="text-[9px] font-black text-gray-600 uppercase tracking-[0.4em] mb-4 italic">POSTED ON</h3>
            <p className="text-sm font-bold text-gray-400">{current.date}</p>
          </div>
        </motion.div>
      </div>

      <div className="absolute bottom-10 left-0 right-0 z-20">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-3 gap-6">
          {news.map((item, i) => (
            <div
              key={i}
              onClick={() => {
                setActiveIndex(i)
                setProgress(0)
              }}
              className="group cursor-pointer"
            >
              <div className="h-1 bg-white/10 rounded-full overflow-hidden mb-3">
                <motion.div
                  className="h-full bg-red-600"
                  initial={{ width: 0 }}
                  animate={{ width: activeIndex === i ? `${progress}%` : activeIndex > i ? "100%" : "0%" }}
                  transition={{ duration: 0.1 }}
                />
              </div>
              <div className={`text-[9px] font-black uppercase tracking-widest transition-colors ${activeIndex === i ? "text-white" : "text-gray-600 group-hover:text-gray-400"}`}>
                0{i + 1} / {item.title}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Home() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isTeamsOpen, setIsTeamsOpen] = useState(false)
  const [isMobileTeamsOpen, setIsMobileTeamsOpen] = useState(false)
  const [bgIndex, setBgIndex] = useState(0)
  const [teamIndex, setTeamIndex] = useState(0)
  const [heroImages, setHeroImages] = useState<string[]>(TEAM_IMAGES)
  const heroImagesLengthRef = useRef(TEAM_IMAGES.length)
  const [teams, setTeams] = useState<any[]>([])
  const [isJerseyModalOpen, setIsJerseyModalOpen] = useState(false)
  const [jerseys, setJerseys] = useState<any[]>([])
  const [selectedJerseyImage, setSelectedJerseyImage] = useState<string | null>(null)
  const [isAvailFormOpen, setIsAvailFormOpen] = useState(false)
  const [isTuneUpModalOpen, setIsTuneUpModalOpen] = useState(false)
  const [tuneUpForm, setTuneUpForm] = useState({
    team_name: '',
    date: '',
    description: '',
    phone_number: ''
  })
  const [selectedJerseyForForm, setSelectedJerseyForForm] = useState<any>(null)
  const [availForm, setAvailForm] = useState({
    name: '',
    number: '',
    size: 'FREESIZE',
    lowerSize: 'FREESIZE',
    type: 'SET'
  })
  const [schedules, setSchedules] = useState<any[]>([])
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [lastOrder, setLastOrder] = useState<any>(null)
  const [isTickerVisible, setIsTickerVisible] = useState(true)
  const [heroAlert, setHeroAlert] = useState('SEASON 4 • Coming Soon')

  useEffect(() => {
    document.documentElement.classList.add('dark')
  }, [])

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const res = await fetch('/api/teams/')
        const data = await res.json()
        setTeams(data)
      } catch (e) {
        console.error("Nav fetch failed", e)
      }
    }
    fetchTeams()

    const fetchHeroImages = async () => {
      try {
        const res = await fetch('/api/hero-images/')
        const data = await res.json()
        const activeImages = data.filter((img: any) => img.is_active).map((img: any) => img.image)
        if (activeImages.length > 0) {
          setHeroImages(activeImages)
          heroImagesLengthRef.current = activeImages.length
        }
      } catch (e) {
        console.error("Hero images fetch failed", e)
      }
    }
    fetchHeroImages()

    const bgTimer = setInterval(() => {
      setBgIndex((prev: number) => (prev + 1) % BACKGROUND_IMAGES.length)
    }, 5000)

    const teamTimer = setInterval(() => {
      setTeamIndex((prev: number) => (prev + 1) % heroImagesLengthRef.current)
    }, 5000)

    const fetchSchedules = async () => {
      try {
        const res = await fetch('/api/schedules/')
        const data = await res.json()
        setSchedules(data)
      } catch (e) {
        console.error("Ticker fetch failed", e)
      }
    }
    fetchSchedules()

    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/site-settings/')
        const data = await res.json()
        const alert = data.find((s: any) => s.key === 'hero_alert')
        if (alert) setHeroAlert(alert.value)
      } catch (e) {
        console.error("Settings fetch failed", e)
      }
    }
    fetchSettings()

    return () => {
      clearInterval(bgTimer)
      clearInterval(teamTimer)
    }
  }, [])

  useEffect(() => {
    if (isJerseyModalOpen) {
      const saved = localStorage.getItem('jerseys')
      if (saved) {
        setJerseys(JSON.parse(saved))
      }
    }
  }, [isJerseyModalOpen])

  const handleReserve = () => {
    if (!availForm.name || !availForm.number) {
      alert("Please fill in the uniform name and squad number.")
      return
    }

    // Save to localStorage so it appears in Jersey Management
    const newOrder = {
      id: Date.now(),
      jerseyName: selectedJerseyForForm?.name || 'Unknown Jersey',
      type: availForm.type,
      printName: availForm.name,
      number: availForm.number,
      size: availForm.size,
      lowerSize: availForm.type === 'SET' ? availForm.lowerSize : null,
      date: new Date().toLocaleDateString()
    }

    try {
      const existingOrders = JSON.parse(localStorage.getItem('jersey_orders') || '[]')
      const updatedOrders = [newOrder, ...existingOrders]
      localStorage.setItem('jersey_orders', JSON.stringify(updatedOrders))

      setLastOrder(newOrder)
      setShowSuccessModal(true)

      setIsAvailFormOpen(false)
      setAvailForm({ name: '', number: '', size: 'FREESIZE', lowerSize: 'FREESIZE', type: 'SET' })
    } catch (e) {
      console.error("Order save failed", e)
      alert("Something went wrong with your reservation. Please try again.")
    }
  }

  const handleTuneUpSubmit = async () => {
    if (!tuneUpForm.team_name || !tuneUpForm.date || !tuneUpForm.phone_number) {
      alert("Please fill in the required fields (Team Name, Date, Phone Number).")
      return
    }

    try {
      const res = await fetch('/api/tune-up-games/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(tuneUpForm),
      })

      if (res.ok) {
        alert("Tune-up game request submitted successfully!")
        setIsTuneUpModalOpen(false)
        setTuneUpForm({ team_name: '', date: '', description: '', phone_number: '' })
      } else {
        alert("Failed to submit tune-up request.")
      }
    } catch (e) {
      console.error("Tune-up submission failed", e)
      alert("An error occurred. Please try again.")
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-red-600 selection:text-white overflow-x-hidden font-sans transition-colors duration-500">
      {/* Premium Background System */}
      <div className="fixed inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={bgIndex}
            initial={{ opacity: 0, scale: 1.15, filter: 'blur(20px)' }}
            animate={{ opacity: 0.35, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.95, filter: 'blur(30px)' }}
            transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${BACKGROUND_IMAGES[bgIndex]})` }}
          />
        </AnimatePresence>

        {/* Layered Overlays */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(220,38,38,0.1),transparent_70%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] pointer-events-none" />

        {/* Animated Glow Orbs */}
        <motion.div
          animate={{ x: [0, 100, 0], y: [0, -50, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute top-[10%] left-[20%] w-[500px] h-[500px] bg-red-600/10 rounded-full blur-[120px]"
        />
        <motion.div
          animate={{ x: [0, -80, 0], y: [0, 100, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-[20%] right-[10%] w-[400px] h-[400px] bg-red-900/10 rounded-full blur-[100px]"
        />
      </div>

      {/* Smart Ticker Bar */}
      <ScoreboardTicker schedules={schedules} teams={teams} isVisible={isTickerVisible} />

      {/* Navbar Redesign */}
      <nav className={`fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-xl transition-all duration-500`}>
        <div className="w-full px-8 h-16 flex items-center justify-between">
          <Link to="/login">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center gap-3 group cursor-pointer"
            >
              <div className="w-8 h-8 relative">
                <div className="absolute inset-0 bg-red-600 rounded-lg blur-lg opacity-0 group-hover:opacity-40 transition-opacity" />
                <img src={logo} alt="San Rio Logo" className="w-full h-full relative z-10 drop-shadow-lg transition-transform group-hover:rotate-12" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg lg:text-xl font-black italic tracking-tighter leading-none whitespace-nowrap bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent uppercase">SAN RIO</span>
                <div className="flex flex-col mt-0.5">
                  <span className="text-[6px] uppercase tracking-[0.3em] text-red-600 font-black leading-none">BASKETBALL</span>
                  <span className="text-[6px] uppercase tracking-[0.3em] text-red-600 font-black leading-none mt-0.5">CLUB</span>
                </div>
              </div>
            </motion.div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-10">
            {['HOME', 'TEAMS', 'DRAFTEE', 'NEWS', 'SCHEDULES', 'SCOREBOARD', 'STANDINGS', 'ALBUM', 'BALLCLUB OFFICER'].map((item) => (
              item === 'TEAMS' ? (
                <div
                  key={item}
                  className="relative group"
                  onMouseEnter={() => setIsTeamsOpen(true)}
                  onMouseLeave={() => setIsTeamsOpen(false)}
                >
                  <button className="flex items-center gap-1.5 text-[11px] font-black tracking-[0.2em] text-gray-400 hover:text-white transition-all relative py-2">
                    {item}
                    <ChevronDown size={14} className={`transition-transform duration-300 ${isTeamsOpen ? 'rotate-180' : ''}`} />
                    <span className={`absolute bottom-0 left-0 h-0.5 bg-red-600 transition-all duration-300 ${isTeamsOpen ? 'w-full shadow-[0_0_10px_rgba(220,38,38,0.5)]' : 'w-0'}`} />
                  </button>

                  <AnimatePresence>
                    {isTeamsOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 15, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 15, scale: 0.95 }}
                        className="absolute top-full -left-6 w-64 mt-2 p-3 bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl z-50"
                      >
                        <div className="grid gap-1">
                          {teams.length > 0 ? (
                            teams.map((team) => (
                              <Link
                                key={team.team_id}
                                to={`/roster/${team.team_id}`}
                                className="flex items-center gap-3 px-4 py-3 text-[11px] font-black tracking-widest text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all group/item"
                              >
                                <div className="w-1.5 h-1.5 rounded-full bg-red-600 scale-0 group-hover/item:scale-100 transition-transform" />
                                {team.name.toUpperCase()}
                              </Link>
                            ))
                          ) : (
                            <div className="px-4 py-3 text-[10px] font-black uppercase text-gray-600 tracking-widest italic">Loading Arena Roster...</div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  key={item}
                  to={item === 'SCHEDULES' ? "/schedule" : item === 'SCOREBOARD' ? "/scoreboard" : item === 'STANDINGS' ? "/standings" : item === 'DRAFTEE' ? "/draftee" : item === 'NEWS' ? "/news" : item === 'ALBUM' ? "/album" : item === 'BALLCLUB OFFICER' ? "/ballclub-officers" : "#"}
                  className="text-[11px] font-black tracking-[0.2em] text-gray-400 hover:text-white transition-all relative group py-2"
                >
                  {item}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-red-600 transition-all group-hover:w-full shadow-[0_0_10px_rgba(220,38,38,0.5)]" />
                </Link>
              )
            ))}



            {/* Theme & Scores Toggle Group */}
            <div className="flex items-center gap-6 pl-8 ml-2 border-l border-white/10 h-10">
              <div className="flex items-center gap-3">
                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-500 select-none">
                  Scores
                </span>
                <button
                  onClick={() => setIsTickerVisible(!isTickerVisible)}
                  className={`relative w-9 h-5 rounded-full transition-colors duration-300 focus:outline-none ${isTickerVisible ? 'bg-red-600' : 'bg-white/10'}`}
                >
                  <div className="absolute inset-0 rounded-full shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]" />
                  <motion.div
                    animate={{ x: isTickerVisible ? 18 : 2 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    className="absolute top-1 w-3 h-3 rounded-full bg-white shadow-[0_2px_4px_rgba(0,0,0,0.3)] z-10"
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden text-white p-2 glass rounded-xl" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden bg-background/95 backdrop-blur-xl border-t border-white/5"
            >
              <div className="flex flex-col px-8 py-6 gap-4">
                {['HOME', 'TEAMS', 'DRAFTEE', 'NEWS', 'SCHEDULES', 'SCOREBOARD', 'STANDINGS', 'ALBUM', 'BALLCLUB OFFICER'].map((item) => (
                  item === 'TEAMS' ? (
                    <div key={item} className="flex flex-col gap-3 pb-2 border-b border-white/5">
                      <div
                        className="flex items-center justify-between cursor-pointer group py-2"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setIsMobileTeamsOpen(prev => !prev);
                        }}
                      >
                        <span className="text-[11px] font-black tracking-[0.2em] text-gray-500 uppercase transition-colors group-hover:text-white">{item}</span>
                        <ChevronDown size={14} className={`text-gray-500 group-hover:text-white transition-transform duration-300 ${isMobileTeamsOpen ? 'rotate-180' : ''}`} />
                      </div>
                      <AnimatePresence>
                        {isMobileTeamsOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="flex flex-col gap-2 pl-4 pt-1 pb-2">
                              {teams && teams.length > 0 ? (
                                teams.map(team => (
                                  <Link
                                    key={team.team_id}
                                    to={`/roster/${team.team_id}`}
                                    onClick={() => setIsMenuOpen(false)}
                                    className="text-[10px] font-black tracking-widest text-gray-400 hover:text-white transition-colors py-1 block w-full"
                                  >
                                    {team.name.toUpperCase()}
                                  </Link>
                                ))
                              ) : (
                                <div className="text-[10px] font-black uppercase text-gray-600 tracking-widest italic py-1">Loading Teams...</div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ) : (
                    <Link
                      key={item}
                      to={item === 'SCHEDULES' ? "/schedule" : item === 'SCOREBOARD' ? "/scoreboard" : item === 'STANDINGS' ? "/standings" : item === 'DRAFTEE' ? "/draftee" : item === 'NEWS' ? "/news" : item === 'HOME' ? "/" : item === 'ALBUM' ? "/album" : item === 'BALLCLUB OFFICER' ? "/ballclub-officers" : "#"}
                      onClick={() => setIsMenuOpen(false)}
                      className="text-[11px] font-black tracking-[0.2em] text-white hover:text-red-500 transition-colors py-2 border-b border-white/5"
                    >
                      {item}
                    </Link>
                  )
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section Redesign */}
      <section className={`relative transition-all duration-500 ${schedules.length > 0 ? 'pt-[160px]' : 'pt-24'} pb-20 px-6 min-h-screen flex items-center overflow-hidden`}>
        <div className="max-w-6xl mx-auto w-full grid lg:grid-cols-2 gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, x: -60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="z-10"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="inline-flex items-center gap-3 px-5 py-2.5 bg-red-600/10 border border-red-600/30 rounded-full text-[10px] font-black text-red-500 mb-10 tracking-[0.3em] uppercase shadow-2xl"
            >
              <div className="w-2.5 h-2.5 bg-red-600 rounded-full animate-pulse shadow-[0_0_10px_rgba(220,38,38,1)]" />
              <span className="animate-shine">{heroAlert}</span>
            </motion.div>

            <h1 className="relative flex flex-col font-black uppercase tracking-tighter leading-[0.8] mb-8 group">
              <motion.span
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="text-4xl md:text-5xl xl:text-6xl italic text-white z-20 transition-transform duration-500 group-hover:-translate-y-2 group-hover:-rotate-2"
              >
                LET YOUR
              </motion.span>
              <motion.span
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.7 }}
                className="text-[5rem] md:text-[7.5rem] xl:text-[10rem] not-italic text-transparent bg-clip-text bg-gradient-to-b from-white via-neutral-400 to-neutral-800 -mt-2 md:-mt-6 -ml-1 drop-shadow-[0_0_80px_rgba(255,255,255,0.1)] transition-all duration-700 select-none"
              >
                SKILLS
              </motion.span>
              <motion.span
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9 }}
                className="text-4xl md:text-5xl xl:text-[5.5rem] not-italic text-white z-20 -mt-4 md:-mt-10 ml-4 transition-transform duration-500 group-hover:translate-x-2 group-hover:rotate-1"
              >
                SPEAK.
              </motion.span>
            </h1>

            <p className="text-gray-400 text-sm md:text-base mb-10 max-w-xl leading-relaxed font-bold italic border-l-4 border-red-600 pl-8 bg-gradient-to-r from-red-600/5 to-transparent py-3">
              A bond forged in Hoops,sweat and friendship.
            </p>

            <div className="flex flex-wrap gap-6">
              <Link to="/schedule">
                <Button size="lg" className="rounded-2xl px-10 text-[10px] tracking-[0.2em] py-7 h-auto font-black bg-white text-black hover:bg-red-600 hover:text-white transition-all uppercase group border-none shadow-xl">
                  <Calendar className="mr-3 w-5 h-5 text-red-600 group-hover:text-white transition-colors" /> VIEW SCHEDULE
                </Button>
              </Link>

              <Button
                onClick={() => setIsTuneUpModalOpen(true)}
                className="rounded-2xl px-10 text-[10px] tracking-[0.2em] py-7 h-auto font-black bg-red-600 border-none text-white hover:bg-white hover:text-red-600 transition-all uppercase shadow-[0_20px_40px_rgba(220,38,38,0.3)]"
              >
                TUNE-UP GAME
              </Button>
            </div>
          </motion.div>

          {/* Premium Visual Component */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >

            <div className="relative z-10 w-full aspect-[4/5] glass-dark rounded-[3rem] border border-white/10 overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,1)] group card-reflection">
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent z-10" />

              <div className="absolute inset-0 p-8">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={teamIndex}
                    src={heroImages[teamIndex]}
                    alt="San Rio Elite"
                    initial={{ opacity: 0, scale: 1.2, filter: 'blur(30px)' }}
                    animate={{ opacity: 1, scale: 1.05, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, scale: 0.8, filter: 'blur(30px)' }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="w-full h-full object-contain drop-shadow-[0_30px_60px_rgba(220,38,38,0.5)] group-hover:scale-110 transition-transform duration-700"
                  />
                </AnimatePresence>
              </div>



              <div className="absolute bottom-12 left-12 right-12 z-20 flex justify-between items-end">
                <div className="flex flex-col gap-1">
                  <span className="text-3xl font-black italic uppercase tracking-tighter text-white">San Rio<br />HOOPERS</span>
                  <span className="text-[10px] text-red-500 font-bold uppercase tracking-[0.5em] mt-2">ATHLETIC DEPT.</span>
                </div>
                <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center -rotate-12 outline outline-offset-4 outline-red-600/30">
                  <span className="text-xs font-black italic">SRBC</span>
                </div>
              </div>
            </div>

            {/* Premium CTA Card */}
            <motion.div
              onClick={() => setIsJerseyModalOpen(true)}
              animate={{ y: [0, -20, 0], rotate: [0, -2, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-10 -right-5 w-56 h-56 glass rounded-[3rem] z-30 shadow-[0_40px_80px_rgba(0,0,0,0.8)] cursor-pointer overflow-hidden group hover:scale-105 transition-all active:scale-95 flex items-center justify-center border border-white/10"
            >
              <div className="absolute inset-0 bg-red-600/5 group-hover:bg-red-600/20 transition-all duration-500" />
              <div className="relative flex flex-col items-center gap-6 p-10">
                <div className="relative">
                  <div className="absolute inset-0 bg-red-600 blur-3xl opacity-30 group-hover:opacity-100 transition-opacity" />
                  <ShoppingBag size={64} className="text-red-600 relative group-hover:scale-110 transition-transform duration-500" />
                </div>
                <div className="text-center">
                  <div className="text-2xl font-black italic text-white tracking-tighter leading-none mb-1">GET GEAR</div>
                  <div className="text-[8px] font-black tracking-[0.4em] text-gray-500 uppercase">AVAIL JERSEY NOW</div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <NewsCarousel />

      <footer className="relative z-10 py-12 border-t border-white/5 bg-background transition-colors duration-500">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <img src={logo} alt="Logo" className="w-10 h-10 transition-transform hover:rotate-12" />
            <div className="flex flex-col">
              <span className="text-xl font-black italic tracking-tighter leading-none text-foreground">SAN RIO</span>
              <span className="text-[8px] font-black tracking-[0.4em] text-red-600 uppercase">Basketball</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">
              Developed by: <span className="text-white">JD LACS</span>
            </span>
          </div>
        </div>
      </footer>


      <Dialog open={isJerseyModalOpen} onOpenChange={setIsJerseyModalOpen}>
        <DialogContent className="max-w-6xl bg-black border-white/10 rounded-[4rem] p-12 overflow-hidden shadow-2xl flex flex-col h-[90vh]">
          <DialogHeader className="mb-12">
            <DialogTitle className="text-5xl font-black italic uppercase tracking-tighter mb-3">Club Jerseys</DialogTitle>
            <div className="w-24 h-1.5 bg-red-600 rounded-full" />
          </DialogHeader>

          <div className="flex-grow overflow-y-auto pr-6 custom-scrollbar">
            {jerseys.length === 0 ? (
              <div className="py-24 text-center">
                <ShoppingBag size={80} className="mx-auto mb-6 opacity-10 text-red-500" />
                <p className="text-2xl font-black uppercase tracking-widest italic text-gray-700">Arena Shop Coming Soon</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 pb-10">
                {jerseys.map((jersey) => (
                  <motion.div key={jersey.id} whileHover={{ y: -10 }} className="group bg-white/5 border border-white/10 rounded-[3rem] overflow-hidden transition-all hover:border-red-600/50">
                    <div className="aspect-[3/4] overflow-hidden relative cursor-pointer" onClick={() => setSelectedJerseyImage(jersey.image)}>
                      <img src={jersey.image} alt={jersey.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-red-600/10 backdrop-blur-sm"><Plus className="text-white w-16 h-16" /></div>
                    </div>
                    <div className="p-8 text-center bg-black/40">
                      <h3 className="text-2xl font-black italic uppercase tracking-tight text-white mb-6">{jersey.name}</h3>
                      <Button onClick={() => { setSelectedJerseyForForm(jersey); setIsAvailFormOpen(true); }} className="w-full py-7 h-auto bg-red-600/10 border border-red-600/30 text-red-500 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-red-600 hover:text-white transition-all shadow-xl">AVAIL GEAR</Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isAvailFormOpen} onOpenChange={setIsAvailFormOpen}>
        <DialogContent className="max-w-md bg-[#0a0a0a] border-white/10 rounded-[3rem] p-12 shadow-2xl">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-4xl font-black italic uppercase tracking-tighter text-red-600">Avail Gear</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Display Name</Label>
              <Input
                type="text"
                value={availForm.name}
                onChange={(e) => setAvailForm({ ...availForm, name: e.target.value })}
                placeholder="UNIFORM NAME"
                className="bg-white/[0.03] border-white/10 rounded-2xl py-6 px-8 text-sm focus:border-red-600 transition-all font-bold tracking-widest uppercase text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Kit Type</Label>
              <div className="grid grid-cols-3 gap-2">
                {['UPPER', 'LOWER', 'SET'].map(t => (
                  <Button
                    key={t}
                    variant={availForm.type === t ? "default" : "outline"}
                    onClick={() => setAvailForm({ ...availForm, type: t })}
                    className={`py-4 h-auto rounded-xl text-[10px] font-black uppercase tracking-widest ${availForm.type === t ? 'bg-red-600 hover:bg-red-700' : 'bg-white/5 border-white/5 text-gray-600'}`}
                  >
                    {t}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Squad Number</Label>
              <Input
                type="text"
                value={availForm.number}
                onChange={(e) => setAvailForm({ ...availForm, number: e.target.value })}
                placeholder="00"
                className="bg-white/[0.03] border-white/10 rounded-2xl py-6 px-8 text-sm focus:border-red-600 transition-all font-bold tracking-widest uppercase text-white"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">
                {availForm.type === 'LOWER' ? 'Lower Size Selection' : 'Upper Size Selection'}
              </Label>
              <div className="grid grid-cols-4 gap-2">
                {['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'FREESIZE'].map((size) => (
                  <Button
                    key={size}
                    variant={availForm.size === size ? "default" : "outline"}
                    onClick={() => setAvailForm({ ...availForm, size })}
                    className={`py-3 h-auto rounded-xl text-[10px] font-black ${availForm.size === size ? 'bg-red-600 hover:bg-red-700' : 'bg-white/5 border-white/5 text-gray-600'}`}
                  >
                    {size}
                  </Button>
                ))}
              </div>
            </div>

            {availForm.type === 'SET' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Lower Size Selection</Label>
                <div className="grid grid-cols-4 gap-2">
                  {['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'FREESIZE'].map((size) => (
                    <Button
                      key={size}
                      variant={availForm.lowerSize === size ? "default" : "outline"}
                      onClick={() => setAvailForm({ ...availForm, lowerSize: size })}
                      className={`py-3 h-auto rounded-xl text-[10px] font-black ${availForm.lowerSize === size ? 'bg-red-600 hover:bg-red-700' : 'bg-white/5 border-white/5 text-gray-600'}`}
                    >
                      {size}
                    </Button>
                  ))}
                </div>
              </motion.div>
            )}

            <Button
              onClick={handleReserve}
              className="w-full py-8 h-auto rounded-2xl bg-red-600 hover:bg-red-700 font-black tracking-widest text-xs shadow-2xl mt-4"
            >
              RESERVE NOW
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedJerseyImage} onOpenChange={() => setSelectedJerseyImage(null)}>
        <DialogContent className="max-w-4xl bg-black/95 border-white/5 rounded-[2rem] p-0 overflow-hidden shadow-2xl flex items-center justify-center">
          {selectedJerseyImage && (
            <img
              src={selectedJerseyImage}
              alt="Jersey Preview"
              className="w-full h-auto object-contain max-h-[85vh]"
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="max-w-lg bg-[#0a0a0a] border-white/10 rounded-[3rem] p-12 shadow-2xl overflow-hidden">
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-red-600/20 rounded-full blur-[60px]" />

          <div className="relative text-center">
            <div className="w-24 h-24 bg-red-600/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-red-600/30">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", damping: 12, delay: 0.2 }}
              >
                <Trophy className="text-red-500 w-10 h-10" />
              </motion.div>
            </div>

            <DialogHeader className="mb-10 text-center">
              <DialogTitle className="text-4xl font-black italic uppercase tracking-tighter text-white mb-2">Order Confirmed</DialogTitle>
              <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.4em]">Reservation Success</p>
            </DialogHeader>

            {lastOrder && (
              <div className="space-y-4 mb-10 text-left">
                <div className="bg-white/5 border border-white/5 rounded-2xl p-6 space-y-4">
                  <div className="flex justify-between items-center pb-4 border-b border-white/5">
                    <span className="text-[10px] font-black text-gray-500 uppercase">Uniform Name</span>
                    <span className="text-sm font-black italic uppercase text-white">{lastOrder.printName}</span>
                  </div>
                  <div className="flex justify-between items-center pb-4 border-b border-white/5">
                    <span className="text-[10px] font-black text-gray-500 uppercase">Squad Number</span>
                    <span className="text-xl font-black text-red-500">#{lastOrder.number}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-gray-500 uppercase">Order Type</span>
                    <span className="px-3 py-1 bg-red-600/10 text-red-500 border border-red-500/20 rounded-md text-[9px] font-black uppercase tracking-wider">{lastOrder.type}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/5 border border-white/5 rounded-2xl p-5 text-center">
                    <p className="text-[9px] font-black text-gray-500 uppercase mb-2">Jersey Size</p>
                    <p className="text-lg font-black text-white">{lastOrder.size}</p>
                  </div>
                  {lastOrder.lowerSize && (
                    <div className="bg-white/5 border border-white/5 rounded-2xl p-5 text-center">
                      <p className="text-[9px] font-black text-gray-500 uppercase mb-2">Shorts Size</p>
                      <p className="text-lg font-black text-white">{lastOrder.lowerSize}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <p className="text-sm font-bold text-gray-400 mb-8 italic text-center">"We will contact you for payment and delivery details."</p>

            <Button
              onClick={() => setShowSuccessModal(false)}
              className="w-full py-8 h-auto bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-widest text-[11px] rounded-[1.5rem] shadow-[0_15px_30px_rgba(220,38,38,0.2)]"
            >
              RETURN TO HOMEPAGE
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={isTuneUpModalOpen} onOpenChange={setIsTuneUpModalOpen}>
        <DialogContent className="max-w-md bg-[#0a0a0a] border-white/10 rounded-[3rem] p-12 shadow-2xl">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-4xl font-black italic uppercase tracking-tighter text-red-600">Set Up Tune-Up</DialogTitle>
          </DialogHeader>
          <div className="space-y-5">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Team Name</Label>
              <Input
                type="text"
                value={tuneUpForm.team_name}
                onChange={(e) => setTuneUpForm({ ...tuneUpForm, team_name: e.target.value })}
                placeholder="YOUR TEAM NAME"
                className="bg-white/[0.03] border-white/10 rounded-2xl py-6 px-8 text-sm focus:border-red-600 transition-all font-bold tracking-widest uppercase text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Requested Date</Label>
              <Input
                type="date"
                value={tuneUpForm.date}
                onChange={(e) => setTuneUpForm({ ...tuneUpForm, date: e.target.value })}
                className="bg-white/[0.03] border-white/10 rounded-2xl py-6 px-8 text-sm focus:border-red-600 transition-all font-bold text-white [color-scheme:dark]"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Description / Notes</Label>
              <Textarea
                value={tuneUpForm.description}
                onChange={(e) => setTuneUpForm({ ...tuneUpForm, description: e.target.value })}
                placeholder="ANY SPECIFIC DETAILS?"
                className="bg-white/[0.03] border-white/10 rounded-2xl py-6 px-8 text-sm focus:border-red-600 transition-all font-bold tracking-widest uppercase text-white min-h-[120px]"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Phone Number</Label>
              <Input
                type="text"
                value={tuneUpForm.phone_number}
                onChange={(e) => setTuneUpForm({ ...tuneUpForm, phone_number: e.target.value })}
                placeholder="CONTACT INFO"
                className="bg-white/[0.03] border-white/10 rounded-2xl py-6 px-8 text-sm focus:border-red-600 transition-all font-bold tracking-widest uppercase text-white"
              />
            </div>

            <Button
              onClick={handleTuneUpSubmit}
              className="w-full py-8 h-auto rounded-2xl bg-red-600 hover:bg-red-700 font-black tracking-widest text-xs shadow-2xl mt-4"
            >
              REQUEST TUNE-UP
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/roster/:teamId" element={<RosterPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/schedule" element={<SchedulePage />} />
      <Route path="/scoreboard" element={<ScoreboardPage />} />
      <Route path="/draftee" element={<DrafteePage />} />
      <Route path="/news" element={<NewsPage />} />
      <Route path="/standings" element={<StandingsPage />} />
      <Route path="/album" element={<AlbumPage />} />
      <Route path="/ballclub-officers" element={<BallclubOfficerPage />} />
    </Routes>
  )
}

export default App
