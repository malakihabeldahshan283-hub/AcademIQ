import { useState, useRef, useEffect, useCallback } from 'react'
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Home, Upload, MessageCircle, BookOpen, Brain, BarChart3,
  Trophy, Mic, Image, Layers, Users, Calendar, GraduationCap,
  Menu, X, Star, Zap, Target, Clock, FileText, ChevronRight,
  Send, Plus, Trash2, Check, AlertCircle, TrendingUp, Award,
  Play, Pause, RotateCcw, LogIn, UserPlus, Eye, EyeOff, Sparkles,
  Flame, LogOut, ChevronDown, ChevronUp, BookMarked, Hash,
  ArrowRight, Lightbulb, BarChart2, PieChart, Activity, Layers3,
  Cpu, Search, Bell, Settings, ChevronLeft, Maximize2,
  Download, Share2, RefreshCw, ExternalLink, Info, HelpCircle
} from 'lucide-react'
import {
  auth as authAPI, chat as chatAPI, summary as summaryAPI,
  flashcards as flashcardsAPI, quiz as quizAPI, analytics as analyticsAPI,
  uploads as uploadsAPI, mentor as mentorAPI, planner as plannerAPI, ocr as ocrAPI,
  gamification as gamificationAPI
} from './api.js'

/* ─── FORMAT MARKDOWN MESSAGE ─── */
const fmtMsg = (text) =>
  text.split('\n').map((line, i) => {
    if (line.startsWith('**') && line.endsWith('**'))
      return <p key={i} style={{fontWeight:700,color:'var(--ink)',marginTop:'10px',marginBottom:'5px',fontFamily:"'Outfit',sans-serif"}}>{line.slice(2,-2)}</p>
    if (line.startsWith('• ') || line.startsWith('- '))
      return <p key={i} style={{marginLeft:'14px',color:'var(--ink3)',fontSize:'13.5px',paddingTop:'3px',display:'flex',alignItems:'flex-start',gap:'7px'}}>
        <span style={{color:'var(--primary)',marginTop:'5px',fontSize:'7px',flexShrink:0}}>●</span>{line.slice(2)}
      </p>
    if (line.trim() === '') return <br key={i}/>
    return <p key={i} style={{color:'var(--ink3)',fontSize:'13.5px',lineHeight:'1.7'}}>{line}</p>
  })

/* ─── XP BAR ─── */
const XPBar = ({ xp, compact }) => {
  const level = Math.floor(xp / 100)
  const pct = xp % 100
  if (compact) return (
    <div className="xp-bar-wrap">
      <span className="xp-level-pill">Lvl {level}</span>
      <div className="progress-bar" style={{flex:1,height:'5px'}}>
        <div className="progress-fill" style={{width:`${pct}%`}}/>
      </div>
    </div>
  )
  return (
    <div className="xp-bar-wrap">
      <span className="xp-level-pill">Lvl {level}</span>
      <div className="progress-bar" style={{flex:1}}>
        <div className="progress-fill" style={{width:`${pct}%`}}/>
      </div>
      <span style={{fontSize:'11.5px',color:'var(--muted)',fontWeight:600,whiteSpace:'nowrap'}}>{xp} XP</span>
    </div>
  )
}

/* ─── PAGE HEADER ─── */
function PageHeader({ title, subtitle, action }) {
  return (
    <div className="page-header-wrap animate-fadeIn">
      <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:'16px'}}>
        <div>
          <h1 className="page-header-title">{title}</h1>
          {subtitle && <p className="page-header-sub">{subtitle}</p>}
        </div>
        {action && <div style={{flexShrink:0}}>{action}</div>}
      </div>
    </div>
  )
}

/* ─── NAV CONFIG ─── */
const navGroups = [
  {
    label: 'Main',
    items: [
      { path:'/', icon:Home, label:'Dashboard' },
      { path:'/upload', icon:Upload, label:'Upload' },
      { path:'/analytics', icon:BarChart3, label:'Analytics' },
    ]
  },
  {
    label: 'AI Tools',
    items: [
      { path:'/chat', icon:MessageCircle, label:'AI Tutor' },
      { path:'/mentor', icon:Sparkles, label:'AI Mentor' },
      { path:'/summary', icon:BookOpen, label:'Summaries' },
      { path:'/planner', icon:Calendar, label:'Study Planner' },
    ]
  },
  {
    label: 'Practice',
    items: [
      { path:'/flashcards', icon:Brain, label:'Flashcards' },
      { path:'/quiz', icon:Target, label:'Quiz' },
      { path:'/exam', icon:GraduationCap, label:'Exam Sim' },
      { path:'/voice', icon:Mic, label:'Voice' },
      { path:'/ocr', icon:Image, label:'OCR' },
    ]
  },
  {
    label: 'Social',
    items: [
      { path:'/gamification', icon:Trophy, label:'Gamification' },
      { path:'/leaderboard', icon:Award, label:'Leaderboard' },
      { path:'/groups', icon:Users, label:'Study Groups' },
      { path:'/whiteboard', icon:Layers, label:'Whiteboard' },
    ]
  }
]
const allNavItems = navGroups.flatMap(g => g.items)

/* ─── SIDEBAR ─── */
function Sidebar({ open, setOpen, user, logout }) {
  const loc = useLocation()
  return (
    <>
      {open && (
        <div style={{position:'fixed',inset:0,zIndex:20,background:'rgba(15,23,42,0.35)',backdropFilter:'blur(4px)'}}
          className="md:hidden" onClick={()=>setOpen(false)}/>
      )}
      <aside className={`sidebar fixed left-0 top-0 h-full z-30 flex flex-col transition-transform duration-300 ease-in-out ${open ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
        style={{width:'240px'}}>

        {/* Logo */}
        <div style={{padding:'20px 18px 16px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',gap:'12px'}}>
          <div style={{width:'36px',height:'36px',borderRadius:'12px',background:'linear-gradient(135deg,#4F46E5,#8B5CF6)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,boxShadow:'0 4px 12px rgba(79,70,229,0.35)'}}>
            <span style={{fontFamily:"'Outfit',sans-serif",fontSize:'18px',color:'#fff',fontWeight:800}}>A</span>
          </div>
          <div style={{flex:1}}>
            <div style={{fontFamily:"'Outfit',sans-serif",fontSize:'17px',fontWeight:800,color:'var(--ink)',letterSpacing:'-0.03em',lineHeight:1}}>
              Academ<span style={{color:'var(--primary)'}}>IQ</span>
            </div>
            <div style={{fontSize:'10.5px',color:'var(--muted)',marginTop:'2px',fontWeight:600,letterSpacing:'0.05em'}}>AI LEARNING PLATFORM</div>
          </div>
          <button className="md:hidden" style={{marginLeft:'auto',color:'var(--muted)',background:'none',border:'none',cursor:'pointer',padding:'4px',display:'flex',borderRadius:'8px'}} onClick={()=>setOpen(false)}>
            <X size={16}/>
          </button>
        </div>

        {/* User Card */}
        {user && (
          <div style={{padding:'16px',borderBottom:'1px solid var(--border)'}}>
            <div style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'12px'}}>
              <div className="avatar" style={{width:'40px',height:'40px',fontSize:'15px',letterSpacing:'-0.02em'}}>
                {user.name?.[0]?.toUpperCase()}
              </div>
              <div style={{minWidth:0,flex:1}}>
                <p style={{fontSize:'13.5px',fontWeight:700,color:'var(--ink)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{user.name}</p>
                <p style={{fontSize:'11px',color:'var(--muted)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{user.email}</p>
              </div>
            </div>
            <XPBar xp={user.xp||0} compact/>
          </div>
        )}

        {/* Nav */}
        <nav style={{flex:1,overflowY:'auto',padding:'12px 10px',display:'flex',flexDirection:'column'}}>
          {navGroups.map(group => (
            <div key={group.label}>
              <div className="nav-section-label">{group.label}</div>
              <div style={{display:'flex',flexDirection:'column',gap:'2px',marginBottom:'4px'}}>
                {group.items.map(({path,icon:Icon,label}) => (
                  <Link key={path} to={path} onClick={()=>setOpen(false)}
                    className={`nav-item ${loc.pathname===path ? 'active' : ''}`}>
                    <Icon size={15} style={{flexShrink:0}}/>
                    <span>{label}</span>
                    {loc.pathname===path && <ChevronRight size={12} style={{marginLeft:'auto',opacity:0.5}}/>}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        {user && (
          <div style={{padding:'12px',borderTop:'1px solid var(--border)',display:'flex',flexDirection:'column',gap:'6px'}}>
            <button className="btn-ghost" style={{width:'100%',fontSize:'13px',padding:'9px',justifyContent:'center',gap:'8px'}} onClick={logout}>
              <LogOut size={14}/> Sign Out
            </button>
          </div>
        )}
      </aside>
    </>
  )
}

/* ─── FLOATING DECORATIVE SHAPES ─── */
function DecoShapes() {
  return (
    <div style={{position:'fixed',inset:0,pointerEvents:'none',zIndex:0,overflow:'hidden'}}>
      <div className="deco-blob" style={{width:'500px',height:'500px',top:'-100px',right:'-100px',background:'radial-gradient(circle, rgba(79,70,229,0.06) 0%, transparent 70%)'}}/>
      <div className="deco-blob" style={{width:'400px',height:'400px',bottom:'0',left:'200px',background:'radial-gradient(circle, rgba(6,182,212,0.05) 0%, transparent 70%)'}}/>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   HOME PAGE
═══════════════════════════════════════════════════════ */
function HomePage({ user }) {
  const navigate = useNavigate()
  const [animCount, setAnimCount] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setAnimCount(true), 300)
    return () => clearTimeout(t)
  }, [])

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const stats = [
    { label:'Files Uploaded', value: user ? 12 : 0, icon: FileText, color:'var(--primary)', bg:'var(--primary-ll)', suffix:'' },
    { label:'Quizzes Taken', value: user ? 8 : 0, icon: Target, color:'var(--blue)', bg:'var(--blue-l)', suffix:'' },
    { label:'Study Hours', value: user ? 24 : 0, icon: Clock, color:'#22C55E', bg:'var(--green-l)', suffix:'h' },
    { label:'Total XP', value: user ? (user.xp||0) : 0, icon: Zap, color:'var(--amber)', bg:'var(--amber-l)', suffix:'' },
  ]

  const quickActions = [
    { label:'Upload Material', desc:'PDF, DOCX, PPTX, Images', icon:Upload, path:'/upload', gradient:'linear-gradient(135deg,#4F46E5,#6366F1)', shadow:'rgba(79,70,229,0.25)' },
    { label:'AI Tutor', desc:'Ask anything, get explanations', icon:MessageCircle, path:'/chat', gradient:'linear-gradient(135deg,#8B5CF6,#A78BFA)', shadow:'rgba(139,92,246,0.25)' },
    { label:'Generate Quiz', desc:'Test your knowledge', icon:Target, path:'/quiz', gradient:'linear-gradient(135deg,#06B6D4,#38BDF8)', shadow:'rgba(6,182,212,0.25)' },
    { label:'Flashcards', desc:'Spaced repetition review', icon:Brain, path:'/flashcards', gradient:'linear-gradient(135deg,#22C55E,#4ADE80)', shadow:'rgba(34,197,94,0.25)' },
    { label:'Track Progress', desc:'Analytics dashboard', icon:BarChart3, path:'/analytics', gradient:'linear-gradient(135deg,#F59E0B,#FBBF24)', shadow:'rgba(245,158,11,0.25)' },
    { label:'Gamification', desc:'Earn XP & achievements', icon:Trophy, path:'/gamification', gradient:'linear-gradient(135deg,#EF4444,#F87171)', shadow:'rgba(239,68,68,0.25)' },
  ]

  return (
    <div className="animate-fadeIn">
      {/* HERO */}
      <div className="card hero-gradient" style={{marginBottom:'28px',padding:'36px',overflow:'hidden',position:'relative'}}>
        {/* Decorative circle */}
        <div style={{position:'absolute',top:'-40px',right:'-40px',width:'200px',height:'200px',borderRadius:'50%',background:'linear-gradient(135deg,rgba(79,70,229,0.1),rgba(139,92,246,0.06))',pointerEvents:'none'}}/>
        <div style={{position:'absolute',bottom:'-60px',right:'60px',width:'140px',height:'140px',borderRadius:'50%',background:'rgba(6,182,212,0.06)',pointerEvents:'none'}}/>

        <div style={{position:'relative',zIndex:1}}>
          {user && (
            <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'14px',flexWrap:'wrap'}}>
              <span className="badge badge-primary" style={{gap:'5px'}}>
                <Sparkles size={10}/> AI-Powered
              </span>
              <span className="badge badge-amber" style={{gap:'5px'}}>
                <Flame size={10}/> 3-day streak 🔥
              </span>
            </div>
          )}

          <h1 style={{fontSize:'clamp(1.6rem,4vw,2.4rem)',marginBottom:'10px',fontFamily:"'Outfit',sans-serif",fontWeight:800,letterSpacing:'-0.03em',color:'var(--ink)'}}>
            {user ? `${greeting()}, ${user.name.split(' ')[0]} 👋` : 'Welcome to AcademIQ 🎓'}
          </h1>
          <p style={{fontSize:'15px',color:'var(--muted)',marginBottom:'24px',maxWidth:'500px',lineHeight:'1.65'}}>
            {user
              ? "You're on a great learning journey! Here's your personalized dashboard."
              : 'Your intelligent AI-powered study companion. Transform how you learn with cutting-edge AI.'}
          </p>

          {!user && (
            <div style={{display:'flex',gap:'12px',flexWrap:'wrap'}}>
              <button className="btn-primary" style={{padding:'12px 28px',fontSize:'14.5px'}} onClick={()=>navigate('/login')}>
                Start Learning Free <ArrowRight size={16}/>
              </button>
              <button className="btn-ghost" onClick={()=>navigate('/login')}>Sign In</button>
            </div>
          )}

          {user && (
            <div style={{maxWidth:'360px'}}>
              <XPBar xp={user.xp||0}/>
              <p style={{fontSize:'12px',color:'var(--muted)',marginTop:'7px'}}>{100 - ((user.xp||0) % 100)} XP until next level</p>
            </div>
          )}
        </div>
      </div>

      {/* STATS */}
      {user && (
        <div className="stagger" style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'14px',marginBottom:'28px'}}>
          {stats.map(({label,value,icon:Icon,color,bg,suffix}) => (
            <div key={label} className="card card-hover" style={{padding:'20px'}}>
              <div className="stat-icon-wrap" style={{background:bg}}>
                <Icon size={20} style={{color}}/>
              </div>
              <p style={{fontFamily:"'Outfit',sans-serif",fontSize:'1.9rem',fontWeight:800,color:'var(--ink)',lineHeight:1,letterSpacing:'-0.03em'}}>
                {animCount ? value : 0}{suffix}
              </p>
              <p style={{fontSize:'12.5px',color:'var(--muted)',marginTop:'5px',fontWeight:500}}>{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* QUICK ACTIONS */}
      <div style={{marginBottom:'28px'}}>
        <div className="section-label">Quick Actions</div>
        <div className="stagger" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'14px'}}>
          {quickActions.map(({label,desc,icon:Icon,path,gradient,shadow}) => (
            <Link key={path} to={path}
              className="card card-hover"
              style={{display:'flex',flexDirection:'column',padding:'22px',borderRadius:'20px',textDecoration:'none',background:'var(--surface)',border:'1px solid var(--border)',transition:'all 0.22s',cursor:'pointer'}}>
              <div style={{width:'44px',height:'44px',borderRadius:'14px',background:gradient,display:'flex',alignItems:'center',justifyContent:'center',marginBottom:'14px',boxShadow:`0 4px 12px ${shadow}`}}>
                <Icon size={20} style={{color:'#fff'}}/>
              </div>
              <p style={{fontWeight:700,fontSize:'14px',color:'var(--ink)',fontFamily:"'Outfit',sans-serif",marginBottom:'5px'}}>{label}</p>
              <p style={{fontSize:'12.5px',color:'var(--muted)',lineHeight:'1.5'}}>{desc}</p>
              <div style={{marginTop:'14px',display:'flex',alignItems:'center',gap:'4px',color:'var(--primary)',fontSize:'12px',fontWeight:600}}>
                Open <ChevronRight size={13}/>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* AI INSIGHTS PANEL */}
      <div className="card" style={{background:'linear-gradient(135deg,rgba(79,70,229,0.05),rgba(139,92,246,0.03))',border:'1px solid rgba(79,70,229,0.1)'}}>
        <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'16px'}}>
          <div className="icon-wrap" style={{background:'var(--primary-ll)'}}>
            <Lightbulb size={17} style={{color:'var(--primary)'}}/>
          </div>
          <div>
            <p style={{fontWeight:700,fontSize:'14px',color:'var(--ink)',fontFamily:"'Outfit',sans-serif"}}>AI Learning Insights</p>
            <p style={{fontSize:'12px',color:'var(--muted)'}}>Personalized recommendations for today</p>
          </div>
        </div>
        <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
          {[
            { text: "Upload a new study material to get AI-powered summaries and flashcards.", tag: "Suggestion", color: 'var(--primary)' },
            { text: "Try the Quiz Generator to test your understanding of uploaded materials.", tag: "Practice", color: 'var(--secondary)' },
            { text: "Visit the AI Mentor for a personalized study strategy based on your performance.", tag: "Strategy", color: 'var(--accent)' },
          ].map((item, i) => (
            <div key={i} style={{display:'flex',alignItems:'flex-start',gap:'12px',padding:'12px 16px',borderRadius:'12px',background:'var(--surface)',border:'1px solid var(--border)'}}>
              <span className="badge" style={{background:`rgba(${i===0?'79,70,229':i===1?'6,182,212':'139,92,246'},0.1)`,color:item.color,flexShrink:0,marginTop:'1px'}}>{item.tag}</span>
              <p style={{fontSize:'13.5px',color:'var(--ink3)',lineHeight:'1.55'}}>{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   AUTH PAGE
═══════════════════════════════════════════════════════ */
function AuthPage({ setUser }) {
  const [mode, setMode] = useState('login')
  const [show, setShow] = useState(false)
  const [form, setForm] = useState({ name:'', email:'', password:'' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const submit = async () => {
    if (!form.email || !form.password) { setError('Please fill in all fields'); return }
    if (mode==='register' && !form.name) { setError('Name is required'); return }
    setLoading(true); setError('')
    try {
      const data = mode === 'login'
        ? await authAPI.login(form.email, form.password)
        : await authAPI.register(form.name, form.email, form.password)
      const u = { ...data.user, level: Math.floor((data.user.xp || 0) / 100) }
      localStorage.setItem('aqToken', data.token)
      localStorage.setItem('aqUser', JSON.stringify(u))
      setUser(u)
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{minHeight:'100vh',display:'flex',position:'relative',overflow:'hidden'}}>
      {/* Left decorative panel */}
      <div style={{display:'none',flex:1,background:'linear-gradient(145deg,#4F46E5 0%,#7C3AED 50%,#06B6D4 100%)',padding:'60px',flexDirection:'column',justifyContent:'space-between',position:'relative',overflow:'hidden'}}
        className="md:flex">
        <div style={{position:'absolute',inset:0,backgroundImage:'radial-gradient(circle at 30% 70%, rgba(255,255,255,0.08) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.06) 0%, transparent 40%)'}}/>
        <div style={{position:'relative',zIndex:1}}>
          <div style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'60px'}}>
            <div style={{width:'42px',height:'42px',borderRadius:'14px',background:'rgba(255,255,255,0.2)',display:'flex',alignItems:'center',justifyContent:'center',backdropFilter:'blur(10px)'}}>
              <span style={{fontFamily:"'Outfit',sans-serif",fontSize:'22px',color:'#fff',fontWeight:800}}>A</span>
            </div>
            <span style={{fontFamily:"'Outfit',sans-serif",fontSize:'20px',color:'#fff',fontWeight:800,letterSpacing:'-0.03em'}}>AcademIQ</span>
          </div>
          <h2 style={{fontFamily:"'Outfit',sans-serif",fontSize:'2.8rem',fontWeight:800,color:'#fff',lineHeight:1.15,letterSpacing:'-0.04em',marginBottom:'20px'}}>
            Learn smarter,<br/>not harder.
          </h2>
          <p style={{color:'rgba(255,255,255,0.75)',fontSize:'16px',lineHeight:'1.7',maxWidth:'360px'}}>
            AI-powered summaries, quizzes, flashcards and personalized mentoring — all in one platform.
          </p>
        </div>
        <div style={{position:'relative',zIndex:1,display:'flex',flexDirection:'column',gap:'16px'}}>
          {[['10,000+','Active Students'],['95%','Satisfaction Rate'],['50+','AI Features']].map(([v,l])=>(
            <div key={l} style={{display:'flex',alignItems:'center',gap:'14px'}}>
              <p style={{fontFamily:"'Outfit',sans-serif",fontSize:'1.6rem',fontWeight:800,color:'#fff',lineHeight:1,minWidth:'80px'}}>{v}</p>
              <p style={{color:'rgba(255,255,255,0.65)',fontSize:'13.5px'}}>{l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right form panel */}
      <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',padding:'32px',background:'var(--bg)',minHeight:'100vh'}}>
        <div className="card animate-scaleIn" style={{width:'100%',maxWidth:'400px',padding:'36px'}}>
          <div style={{textAlign:'center',marginBottom:'32px'}}>
            <div style={{width:'56px',height:'56px',borderRadius:'18px',background:'linear-gradient(135deg,#4F46E5,#8B5CF6)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px',boxShadow:'0 8px 24px rgba(79,70,229,0.3)'}}>
              <span style={{fontFamily:"'Outfit',sans-serif",fontSize:'28px',color:'#fff',fontWeight:800}}>A</span>
            </div>
            <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:'1.7rem',fontWeight:800,marginBottom:'6px',letterSpacing:'-0.03em'}}>
              {mode==='login' ? 'Welcome back' : 'Create account'}
            </h1>
            <p style={{fontSize:'13.5px',color:'var(--muted)'}}>
              {mode==='login' ? 'Sign in to your learning dashboard' : 'Start your AI learning journey today'}
            </p>
          </div>

          <div className="tab-switcher" style={{marginBottom:'24px'}}>
            {['login','register'].map(m => (
              <button key={m} className={`tab-btn ${mode===m?'active':''}`} onClick={()=>setMode(m)}>
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
            {mode==='register' && (
              <div>
                <label style={{fontSize:'12.5px',fontWeight:600,color:'var(--ink3)',marginBottom:'6px',display:'block'}}>Full Name</label>
                <input placeholder="Your full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
              </div>
            )}
            <div>
              <label style={{fontSize:'12.5px',fontWeight:600,color:'var(--ink3)',marginBottom:'6px',display:'block'}}>Email Address</label>
              <input type="email" placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
            </div>
            <div>
              <label style={{fontSize:'12.5px',fontWeight:600,color:'var(--ink3)',marginBottom:'6px',display:'block'}}>Password</label>
              <div style={{position:'relative'}}>
                <input type={show?'text':'password'} placeholder="••••••••" value={form.password}
                  onChange={e=>setForm({...form,password:e.target.value})}
                  style={{paddingRight:'44px'}}
                  onKeyDown={e=>e.key==='Enter'&&submit()}/>
                <button onClick={()=>setShow(!show)} style={{position:'absolute',right:'14px',top:'50%',transform:'translateY(-50%)',color:'var(--muted)',background:'none',border:'none',cursor:'pointer',padding:0,display:'flex'}}>
                  {show ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
              </div>
            </div>
            {error && (
              <div style={{display:'flex',alignItems:'center',gap:'8px',padding:'10px 14px',borderRadius:'10px',background:'var(--red-l)',border:'1px solid rgba(239,68,68,0.2)'}}>
                <AlertCircle size={14} style={{color:'#DC2626',flexShrink:0}}/>
                <p style={{fontSize:'13px',color:'#DC2626'}}>{error}</p>
              </div>
            )}
            <button className="btn-primary" style={{width:'100%',padding:'13px',fontSize:'14.5px',marginTop:'4px',justifyContent:'center'}} onClick={submit} disabled={loading}>
              {loading ? (
                <span style={{display:'flex',alignItems:'center',gap:'8px',justifyContent:'center'}}>
                  <div className="animate-spin" style={{width:'15px',height:'15px',border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'#fff',borderRadius:'50%'}}/>
                  Please wait...
                </span>
              ) : mode==='login' ? 'Sign In to Dashboard' : 'Create Free Account'}
            </button>
          </div>

          <p style={{textAlign:'center',fontSize:'13px',marginTop:'18px',color:'var(--muted)'}}>
            {mode==='login' ? "Don't have an account? " : "Already have an account? "}
            <button style={{color:'var(--primary)',background:'none',border:'none',cursor:'pointer',fontFamily:'inherit',fontSize:'inherit',fontWeight:600}}
              onClick={()=>setMode(m=>m==='login'?'register':'login')}>
              {mode==='login' ? 'Sign Up Free' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   UPLOAD PAGE
═══════════════════════════════════════════════════════ */
function UploadPage({ addXP }) {
  const [files, setFiles] = useState([])
  const [dragging, setDragging] = useState(false)
  const [processing, setProcessing] = useState(null)
  const [summaryData, setSummaryData] = useState(null)
  const inputRef = useRef()

  const addFiles = (newFiles) => {
    const arr = Array.from(newFiles).map(f => ({
      id: Date.now() + Math.random(),
      name: f.name,
      size: (f.size/1024).toFixed(1) + ' KB',
      type: f.name.split('.').pop().toUpperCase(),
      status: 'ready',
      rawFile: f
    }))
    setFiles(prev => [...prev, ...arr])
  }

  const analyze = async (id) => {
    const fileEntry = files.find(f => f.id === id)
    if (!fileEntry?.rawFile) return
    setProcessing(id)
    setFiles(prev => prev.map(f => f.id===id ? {...f, status:'processing'} : f))
    try {
      const { file } = await uploadsAPI.upload(fileEntry.rawFile)
      const summaryResult = await summaryAPI.fromFile(file.id)
      setSummaryData(summaryResult)
      localStorage.setItem('lastUploadedFileId', file.id)
      setFiles(prev => prev.map(f => f.id===id ? {...f, status:'done', serverId: file.id} : f))
      addXP(30)
    } catch (err) {
      setFiles(prev => prev.map(f => f.id===id ? {...f, status:'error', error: err.message} : f))
    }
    setProcessing(null)
  }

  const formats = [
    { icon:'📄', label:'PDF', desc:'Research papers, textbooks' },
    { icon:'📝', label:'Word', desc:'Notes & assignments' },
    { icon:'📊', label:'PowerPoint', desc:'Slides & presentations' },
    { icon:'🖼️', label:'Images', desc:'Diagrams & notes (OCR)' },
    { icon:'🎵', label:'Audio', desc:'Lectures (Whisper AI)' },
    { icon:'📃', label:'Text', desc:'Plain text notes' },
  ]

  const typeColors = { PDF:'var(--red)', DOCX:'var(--blue)', PPTX:'var(--amber)', TXT:'var(--green)', PNG:'var(--violet)', JPG:'var(--violet)' }

  return (
    <div className="animate-fadeIn">
      <PageHeader title="Upload Materials" subtitle="AI analyzes your files and generates summaries, quizzes & flashcards instantly"/>

      {/* Upload Zone */}
      <div className={`upload-zone ${dragging ? 'dragging' : ''}`}
        style={{padding:'56px 32px',textAlign:'center',marginBottom:'24px'}}
        onDragOver={e=>{e.preventDefault();setDragging(true)}}
        onDragLeave={()=>setDragging(false)}
        onDrop={e=>{e.preventDefault();setDragging(false);addFiles(e.dataTransfer.files)}}
        onClick={()=>inputRef.current.click()}>

        <div style={{width:'72px',height:'72px',borderRadius:'22px',background:'linear-gradient(135deg,rgba(79,70,229,0.1),rgba(139,92,246,0.07))',border:'1px solid rgba(79,70,229,0.15)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 20px'}}>
          <Upload size={30} style={{color:'var(--primary)'}} className="animate-float"/>
        </div>
        <p style={{fontWeight:700,fontSize:'16px',color:'var(--ink)',marginBottom:'8px',fontFamily:"'Outfit',sans-serif"}}>
          {dragging ? 'Drop it here!' : 'Drop files here or click to browse'}
        </p>
        <p style={{fontSize:'13.5px',color:'var(--muted)',marginBottom:'24px'}}>PDF, DOCX, PPTX, TXT, PNG, JPG, MP3, WAV</p>
        <button className="btn-primary" style={{padding:'12px 28px',fontSize:'14px'}} onClick={e=>{e.stopPropagation();inputRef.current.click()}}>
          <Upload size={15}/> Choose Files
        </button>
        <input ref={inputRef} type="file" style={{display:'none'}} multiple accept=".pdf,.docx,.pptx,.txt,.png,.jpg,.mp3,.wav" onChange={e=>addFiles(e.target.files)}/>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div style={{marginBottom:'24px'}}>
          <div className="section-label">Uploaded Files ({files.length})</div>
          <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
            {files.map(f => (
              <div key={f.id} className="card" style={{display:'flex',alignItems:'center',gap:'14px',padding:'16px 20px'}}>
                <div style={{width:'44px',height:'44px',borderRadius:'13px',background:`rgba(${f.type==='PDF'?'239,68,68':f.type==='DOCX'?'59,130,246':'79,70,229'},0.08)`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                  <FileText size={18} style={{color:typeColors[f.type]||'var(--primary)'}}/>
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <p style={{fontWeight:600,fontSize:'14px',color:'var(--ink)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{f.name}</p>
                  <div style={{display:'flex',alignItems:'center',gap:'8px',marginTop:'4px'}}>
                    <span className="badge badge-gray" style={{fontSize:'10px'}}>{f.type}</span>
                    <span style={{fontSize:'12px',color:'var(--muted)'}}>{f.size}</span>
                  </div>
                </div>
                <div style={{display:'flex',alignItems:'center',gap:'10px',flexShrink:0}}>
                  {f.status === 'ready' && (
                    <button className="btn-primary" style={{padding:'7px 16px',fontSize:'12.5px'}} onClick={()=>analyze(f.id)}>
                      <Sparkles size={13}/> Analyze
                    </button>
                  )}
                  {f.status === 'processing' && (
                    <div style={{display:'flex',alignItems:'center',gap:'7px',fontSize:'12.5px',color:'var(--primary)',fontWeight:600}}>
                      <div className="animate-spin" style={{width:'14px',height:'14px',border:'2px solid rgba(79,70,229,0.2)',borderTopColor:'var(--primary)',borderRadius:'50%'}}/>
                      Processing...
                    </div>
                  )}
                  {f.status === 'done' && (
                    <span className="badge badge-green" style={{gap:'5px'}}>
                      <Check size={11}/> Ready
                    </span>
                  )}
                  {f.status === 'error' && (
                    <span className="badge badge-red" title={f.error}>Error</span>
                  )}
                  <button onClick={()=>setFiles(prev=>prev.filter(x=>x.id!==f.id))}
                    style={{color:'var(--muted)',background:'none',border:'none',cursor:'pointer',padding:'6px',display:'flex',borderRadius:'8px',transition:'all 0.15s'}}
                    onMouseEnter={e=>e.currentTarget.style.color='var(--red)'}
                    onMouseLeave={e=>e.currentTarget.style.color='var(--muted)'}>
                    <Trash2 size={15}/>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary Result */}
      {summaryData && (
        <div className="card animate-fadeUp" style={{marginBottom:'24px',border:'1px solid rgba(79,70,229,0.15)',background:'linear-gradient(135deg,rgba(79,70,229,0.03),rgba(139,92,246,0.02))'}}>
          <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'18px'}}>
            <div className="icon-wrap" style={{background:'var(--primary-ll)'}}>
              <Sparkles size={17} style={{color:'var(--primary)'}}/>
            </div>
            <div>
              <h3 style={{fontFamily:"'Outfit',sans-serif"}}>{summaryData.summary?.title || 'Summary'}</h3>
              <p style={{fontSize:'12px',color:'var(--muted)'}}>AI-Generated Summary</p>
            </div>
            <span className="badge badge-primary" style={{marginLeft:'auto'}}>+30 XP</span>
          </div>
          <p style={{fontSize:'13.5px',color:'var(--ink3)',lineHeight:'1.7',marginBottom:'18px'}}>{summaryData.summary?.summary}</p>
          {summaryData.summary?.keyPoints?.length > 0 && (
            <div>
              <p style={{fontSize:'12px',fontWeight:700,color:'var(--muted)',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:'10px'}}>Key Points</p>
              <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
                {summaryData.summary.keyPoints.map((p,i) => (
                  <div key={i} style={{display:'flex',gap:'10px',alignItems:'flex-start'}}>
                    <div style={{width:'22px',height:'22px',borderRadius:'7px',background:'var(--primary-ll)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,marginTop:'1px'}}>
                      <Check size={12} style={{color:'var(--primary)'}}/>
                    </div>
                    <p style={{fontSize:'13.5px',color:'var(--ink3)',lineHeight:'1.55'}}>{p}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Supported Formats */}
      <div className="section-label">Supported Formats</div>
      <div className="stagger" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'12px'}}>
        {formats.map(({icon,label,desc}) => (
          <div key={label} className="card card-hover" style={{padding:'18px',textAlign:'center'}}>
            <div style={{fontSize:'26px',marginBottom:'10px'}}>{icon}</div>
            <p style={{fontWeight:700,fontSize:'13.5px',color:'var(--ink)',fontFamily:"'Outfit',sans-serif"}}>{label}</p>
            <p style={{fontSize:'12px',color:'var(--muted)',marginTop:'4px',lineHeight:'1.45'}}>{desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   AI CHAT PAGE
═══════════════════════════════════════════════════════ */
function ChatPage({ addXP }) {
  const [messages, setMessages] = useState([
    { role:'ai', text:"Hello! I'm your AI study assistant powered by advanced AI. Ask me anything about your courses — I'll explain concepts clearly with examples, analogies, and step-by-step breakdowns. What would you like to learn today?" }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef()

  useEffect(() => { bottomRef.current?.scrollIntoView({behavior:'smooth'}) }, [messages])

  const send = async () => {
    if (!input.trim() || loading) return
    const q = input.trim(); setInput('')
    const newMessages = [...messages, {role:'user', text:q}]
    setMessages(newMessages)
    setLoading(true)
    try {
      const { reply } = await chatAPI.send(q, messages)
      setMessages(p => [...p, {role:'ai', text:reply}])
      addXP(10)
    } catch (err) {
      setMessages(p => [...p, {role:'ai', text:`Sorry, I couldn't connect to the AI backend. Please ensure the server is running.\n\n**Error**: ${err.message}`}])
    }
    setLoading(false)
  }

  const suggestions = ['Explain gradient descent', 'What is overfitting?', 'How does attention work in transformers?']

  return (
    <div className="animate-fadeIn" style={{maxWidth:'720px',margin:'0 auto',display:'flex',flexDirection:'column',height:'calc(100vh - 100px)'}}>
      <PageHeader title="AI Tutor" subtitle="Ask questions, get instant crystal-clear explanations"/>

      <div className="card" style={{flex:1,display:'flex',flexDirection:'column',overflow:'hidden',padding:0}}>
        {/* Chat header */}
        <div style={{padding:'16px 20px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',gap:'12px'}}>
          <div style={{width:'38px',height:'38px',borderRadius:'12px',background:'linear-gradient(135deg,var(--primary),var(--accent))',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <Sparkles size={17} style={{color:'#fff'}}/>
          </div>
          <div>
            <p style={{fontWeight:700,fontSize:'14px',color:'var(--ink)',fontFamily:"'Outfit',sans-serif"}}>AcademIQ AI Tutor</p>
            <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
              <div style={{width:'7px',height:'7px',borderRadius:'50%',background:'var(--green)'}} className="animate-pulse"/>
              <p style={{fontSize:'12px',color:'var(--green)',fontWeight:600}}>Online — Ready to help</p>
            </div>
          </div>
          <span className="badge badge-primary" style={{marginLeft:'auto'}}>+10 XP / message</span>
        </div>

        {/* Messages */}
        <div style={{flex:1,overflowY:'auto',padding:'20px',display:'flex',flexDirection:'column',gap:'16px'}} className="chat-scroll">
          {messages.map((m,i) => (
            <div key={i} style={{display:'flex',justifyContent:m.role==='user'?'flex-end':'flex-start',gap:'10px'}} className="animate-fadeIn">
              {m.role==='ai' && (
                <div style={{width:'34px',height:'34px',borderRadius:'11px',background:'linear-gradient(135deg,var(--primary),var(--accent))',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,marginTop:'2px',boxShadow:'0 3px 10px rgba(79,70,229,0.25)'}}>
                  <Sparkles size={15} style={{color:'#fff'}}/>
                </div>
              )}
              <div style={{maxWidth:'80%',padding:'14px 18px',borderRadius:m.role==='user'?'18px 18px 4px 18px':'18px 18px 18px 4px',fontSize:'13.5px',lineHeight:'1.65',
                background:m.role==='user'?'linear-gradient(135deg,var(--primary),#6366F1)':'var(--surface2)',
                color:m.role==='user'?'#fff':'var(--ink)',
                border:m.role==='user'?'none':'1px solid var(--border)',
                boxShadow:m.role==='user'?'0 4px 14px rgba(79,70,229,0.2)':'var(--shadow-xs)'}}>
                {m.role === 'ai' ? fmtMsg(m.text) : m.text}
              </div>
              {m.role==='user' && (
                <div className="avatar" style={{width:'34px',height:'34px',fontSize:'13px',flexShrink:0,marginTop:'2px'}}>U</div>
              )}
            </div>
          ))}
          {loading && (
            <div style={{display:'flex',gap:'10px'}} className="animate-fadeIn">
              <div style={{width:'34px',height:'34px',borderRadius:'11px',background:'linear-gradient(135deg,var(--primary),var(--accent))',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,boxShadow:'0 3px 10px rgba(79,70,229,0.25)'}}>
                <Sparkles size={15} style={{color:'#fff'}}/>
              </div>
              <div style={{padding:'14px 18px',borderRadius:'18px 18px 18px 4px',background:'var(--surface2)',border:'1px solid var(--border)'}}>
                <div className="typing-dots"><span/><span/><span/></div>
              </div>
            </div>
          )}
          <div ref={bottomRef}/>
        </div>

        {/* Suggestions */}
        {messages.length === 1 && (
          <div style={{padding:'12px 20px',borderTop:'1px solid var(--border)',display:'flex',gap:'8px',flexWrap:'wrap'}}>
            {suggestions.map(s => (
              <button key={s} onClick={()=>setInput(s)} className="btn-ghost" style={{fontSize:'12px',padding:'6px 12px',borderRadius:'99px'}}>
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={{padding:'16px 20px',borderTop:'1px solid var(--border)',display:'flex',gap:'10px',alignItems:'flex-end'}}>
          <div style={{flex:1,position:'relative'}}>
            <input
              placeholder="Ask about any topic, concept, or problem..."
              value={input}
              onChange={e=>setInput(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&send()}
              style={{paddingRight:'16px'}}
            />
          </div>
          <button className="btn-primary" style={{padding:'11px 16px',flexShrink:0,borderRadius:'12px'}} onClick={send} disabled={!input.trim()||loading}>
            <Send size={16}/>
          </button>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   SUMMARY PAGE
═══════════════════════════════════════════════════════ */
function SummaryPage({ addXP }) {
  const [text, setText] = useState('')
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(false)

  const generate = async () => {
    if (!text.trim()) return
    setLoading(true)
    try {
      const { summary: result } = await summaryAPI.generate(text)
      setSummary(result)
      addXP(25)
    } catch (err) {
      alert('Summary failed: ' + err.message)
    }
    setLoading(false)
  }

  return (
    <div className="animate-fadeIn">
      <PageHeader title="AI Summaries" subtitle="Paste study material — get structured summaries in seconds"/>

      <div className="card" style={{marginBottom:'20px'}}>
        <label style={{display:'block',fontSize:'13px',fontWeight:600,color:'var(--ink3)',marginBottom:'10px'}}>
          Paste your text or notes
        </label>
        <textarea
          style={{height:'150px',resize:'none',background:'var(--surface2)'}}
          placeholder="Paste lecture notes, textbook chapters, or any study material..."
          value={text}
          onChange={e=>setText(e.target.value)}
        />
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:'14px'}}>
          <p style={{fontSize:'12px',color:'var(--muted)'}}>{text.length} characters</p>
          <button className="btn-primary" onClick={generate} disabled={loading||!text.trim()}>
            {loading ? (
              <span style={{display:'flex',alignItems:'center',gap:'8px'}}>
                <div className="animate-spin" style={{width:'14px',height:'14px',border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'#fff',borderRadius:'50%'}}/>
                Generating...
              </span>
            ) : <><Sparkles size={14}/> Generate Summary</>}
          </button>
        </div>
      </div>

      {summary && (
        <div className="animate-fadeUp" style={{display:'flex',flexDirection:'column',gap:'16px'}}>
          <div className="card" style={{borderLeft:'3px solid var(--primary)'}}>
            <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'14px'}}>
              <h2 style={{flex:1,fontFamily:"'Outfit',sans-serif"}}>{summary.title}</h2>
              <span className="badge badge-primary">+25 XP</span>
            </div>
            <p style={{fontSize:'13.5px',color:'var(--ink3)',lineHeight:'1.7'}}>{summary.summary}</p>
          </div>

          <div className="card">
            <div className="section-label">Key Points</div>
            <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
              {summary.keyPoints?.map((p,i) => (
                <div key={i} style={{display:'flex',gap:'12px',alignItems:'flex-start'}}>
                  <div style={{width:'24px',height:'24px',borderRadius:'8px',background:'var(--primary-ll)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,marginTop:'1px'}}>
                    <Check size={13} style={{color:'var(--primary)'}}/>
                  </div>
                  <p style={{fontSize:'13.5px',color:'var(--ink3)',lineHeight:'1.6',flex:1}}>{p}</p>
                </div>
              ))}
            </div>
          </div>

          {summary.concepts?.length > 0 && (
            <div className="card">
              <div className="section-label">Key Concepts</div>
              <div style={{display:'flex',gap:'8px',flexWrap:'wrap'}}>
                {summary.concepts.map(c => (
                  <span key={c} className="badge badge-primary" style={{fontSize:'12px',padding:'5px 12px'}}>{c}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   FLASHCARDS PAGE
═══════════════════════════════════════════════════════ */
function FlashcardsPage({ addXP }) {
  const defaultCards = [
    {id:1,question:'What is gradient descent?',answer:'An optimization algorithm that iteratively adjusts parameters to minimize a loss function by moving in the direction of steepest descent.'},
    {id:2,question:'Define overfitting',answer:'When a model learns the training data too well, including noise, resulting in poor performance on unseen data.'},
    {id:3,question:'What is backpropagation?',answer:'An algorithm that computes gradients of the loss function with respect to all weights using the chain rule of calculus.'},
    {id:4,question:'Explain the attention mechanism',answer:'A technique allowing neural networks to focus on relevant parts of the input when producing each output, enabling context-aware representations.'},
  ]
  const [allCards, setAllCards] = useState(defaultCards)
  const [cards, setCards] = useState(defaultCards)
  const [current, setCurrent] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState([])
  const [review, setReview] = useState([])
  const [done, setDone] = useState(false)
  const [genText, setGenText] = useState('')
  const [generating, setGenerating] = useState(false)
  const [showGen, setShowGen] = useState(false)

  useEffect(() => {
    const loadCards = async () => {
      try {
        const fileId = localStorage.getItem('lastUploadedFileId')
        if (fileId) {
          const { cards } = await flashcardsAPI.generateFromFile(fileId, 8)
          setAllCards(cards); setCards(cards)
        }
      } catch {}
    }
    loadCards()
  }, [])

  const generateCards = async () => {
    if (!genText.trim()) return
    setGenerating(true)
    try {
      const { cards: newCards } = await flashcardsAPI.generate(genText, 8)
      setAllCards(newCards); setCards(newCards)
      setCurrent(0); setFlipped(false); setKnown([]); setReview([]); setDone(false)
      setShowGen(false); addXP(15)
    } catch (err) { alert('Generation failed: ' + err.message) }
    setGenerating(false)
  }

  const next = (correct) => {
    if (correct) setKnown(p=>[...p,cards[current].id])
    else setReview(p=>[...p,cards[current].id])
    setFlipped(false)
    setTimeout(() => {
      if (current < cards.length-1) setCurrent(p=>p+1)
      else { setDone(true); addXP(known.length*15) }
    }, 200)
  }

  if (done) return (
    <div className="animate-fadeIn" style={{maxWidth:'480px',margin:'0 auto'}}>
      <div className="card" style={{textAlign:'center',padding:'48px 32px'}}>
        <div style={{width:'80px',height:'80px',borderRadius:'50%',background:'linear-gradient(135deg,rgba(34,197,94,0.12),rgba(6,182,212,0.08))',border:'2px solid rgba(34,197,94,0.2)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 20px',fontSize:'36px'}}>
          🎉
        </div>
        <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:'1.8rem',marginBottom:'8px'}}>Session Complete!</h1>
        <p style={{color:'var(--muted)',fontSize:'14px',marginBottom:'24px'}}>{known.length} mastered · {review.length} need review</p>
        <div style={{width:'180px',margin:'0 auto 16px'}} className="progress-bar">
          <div className="progress-fill" style={{width:`${(known.length/cards.length)*100}%`}}/>
        </div>
        <p style={{color:'var(--primary)',fontWeight:700,fontSize:'16px',marginBottom:'24px'}}>+{known.length*15} XP earned!</p>
        <button className="btn-primary" style={{padding:'12px 28px'}} onClick={()=>{setDone(false);setCurrent(0);setFlipped(false);setKnown([]);setReview([])}}>
          <RotateCcw size={15}/> Try Again
        </button>
      </div>
    </div>
  )

  return (
    <div className="animate-fadeIn" style={{maxWidth:'540px',margin:'0 auto'}}>
      <PageHeader
        title="Flashcards"
        subtitle={`Card ${current+1} of ${cards.length}`}
        action={
          <button className="btn-ghost" style={{fontSize:'12.5px',padding:'8px 14px'}} onClick={()=>setShowGen(!showGen)}>
            <Sparkles size={13}/> {showGen ? 'Cancel' : 'Generate'}
          </button>
        }
      />

      {showGen && (
        <div className="card animate-fadeIn" style={{marginBottom:'18px'}}>
          <p style={{fontSize:'13px',fontWeight:600,color:'var(--ink3)',marginBottom:'10px'}}>Generate flashcards from your notes</p>
          <textarea style={{height:'90px',resize:'none',marginBottom:'12px'}} placeholder="Paste text to generate flashcards from..." value={genText} onChange={e=>setGenText(e.target.value)}/>
          <button className="btn-primary" onClick={generateCards} disabled={generating||!genText.trim()}>
            {generating ? 'Generating...' : <><Sparkles size={14}/> Generate Flashcards</>}
          </button>
        </div>
      )}

      {/* Progress dots */}
      <div style={{display:'flex',gap:'6px',justifyContent:'center',marginBottom:'24px'}}>
        {cards.map((_,i) => (
          <div key={i} style={{height:'6px',width:i===current?'28px':'8px',borderRadius:'99px',
            background:i===current?'var(--primary)':known.includes(cards[i].id)?'var(--green)':review.includes(cards[i].id)?'var(--red)':'var(--surface3)',
            transition:'all 0.35s cubic-bezier(0.4,0,0.2,1)'}}/>
        ))}
      </div>

      {/* Card */}
      <div style={{perspective:'1200px',cursor:'pointer',marginBottom:'24px'}} onClick={()=>setFlipped(!flipped)}>
        <div style={{position:'relative',width:'100%',transition:'transform 0.55s cubic-bezier(0.4,0,0.2,1)',height:'220px',transformStyle:'preserve-3d',transform:flipped?'rotateY(180deg)':'rotateY(0)'}}>
          {/* Front */}
          <div className="card" style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',textAlign:'center',backfaceVisibility:'hidden',padding:'32px'}}>
            <span className="badge badge-blue" style={{marginBottom:'20px'}}>Question</span>
            <p style={{fontSize:'18px',fontFamily:"'Outfit',sans-serif",fontWeight:700,color:'var(--ink)',lineHeight:1.4,padding:'0 8px'}}>
              {cards[current]?.question || cards[current]?.q}
            </p>
            <p style={{fontSize:'12px',color:'var(--muted)',marginTop:'24px',display:'flex',alignItems:'center',gap:'5px'}}>
              Tap to reveal <ChevronRight size={11}/>
            </p>
          </div>
          {/* Back */}
          <div className="card" style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',textAlign:'center',backfaceVisibility:'hidden',transform:'rotateY(180deg)',background:'linear-gradient(135deg,rgba(79,70,229,0.04),rgba(139,92,246,0.03))',padding:'32px'}}>
            <span className="badge badge-green" style={{marginBottom:'20px'}}>Answer</span>
            <p style={{fontSize:'14.5px',color:'var(--ink3)',lineHeight:'1.7',padding:'0 8px'}}>
              {cards[current]?.answer || cards[current]?.a}
            </p>
          </div>
        </div>
      </div>

      {flipped && (
        <div className="animate-fadeIn" style={{display:'flex',gap:'12px',justifyContent:'center'}}>
          <button onClick={()=>next(false)}
            style={{flex:1,padding:'13px',borderRadius:'14px',border:'1.5px solid rgba(239,68,68,0.3)',background:'rgba(239,68,68,0.05)',color:'var(--red)',fontWeight:600,fontSize:'14px',cursor:'pointer',transition:'all 0.18s',fontFamily:'inherit',display:'flex',alignItems:'center',justifyContent:'center',gap:'7px'}}
            onMouseEnter={e=>{e.currentTarget.style.background='rgba(239,68,68,0.1)'}}
            onMouseLeave={e=>{e.currentTarget.style.background='rgba(239,68,68,0.05)'}}>
            <X size={15}/> Need Review
          </button>
          <button onClick={()=>next(true)}
            style={{flex:1,padding:'13px',borderRadius:'14px',border:'1.5px solid rgba(34,197,94,0.3)',background:'rgba(34,197,94,0.05)',color:'#16A34A',fontWeight:600,fontSize:'14px',cursor:'pointer',transition:'all 0.18s',fontFamily:'inherit',display:'flex',alignItems:'center',justifyContent:'center',gap:'7px'}}
            onMouseEnter={e=>{e.currentTarget.style.background='rgba(34,197,94,0.1)'}}
            onMouseLeave={e=>{e.currentTarget.style.background='rgba(34,197,94,0.05)'}}>
            <Check size={15}/> Got It! +15 XP
          </button>
        </div>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   QUIZ PAGE
═══════════════════════════════════════════════════════ */
function QuizPage({ addXP }) {
  const defaultQuestions = [
    { id:1, question:'What does CPU stand for?', options:['Central Processing Unit','Computer Personal Unit','Core Processing Utility','Central Program Uploader'], answer:0, type:'MCQ' },
    { id:2, question:'Python is a compiled language.', options:['True','False'], answer:1, type:'T/F' },
    { id:3, question:'What is the time complexity of binary search?', options:['O(n)','O(n²)','O(log n)','O(1)'], answer:2, type:'MCQ' },
    { id:4, question:'Which data structure uses LIFO?', options:['Queue','Stack','Array','Linked List'], answer:1, type:'MCQ' },
    { id:5, question:'HTTP stands for HyperText Transfer Protocol.', options:['True','False'], answer:0, type:'T/F' },
  ]
  const [questions, setQuestions] = useState(defaultQuestions)
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState(null)
  const [answers, setAnswers] = useState([])
  const [done, setDone] = useState(false)
  const [timer, setTimer] = useState(30)
  const [genText, setGenText] = useState('')
  const [generating, setGenerating] = useState(false)
  const [showGen, setShowGen] = useState(false)
  const startTime = useRef(Date.now())

  useEffect(() => {
    if (done || selected !== null) return
    const t = setInterval(() => setTimer(p => {
      if (p <= 1) { handleNext(null); return 30 }
      return p-1
    }), 1000)
    return () => clearInterval(t)
  }, [current, done, selected])

  const generateQuiz = async () => {
    if (!genText.trim()) return
    setGenerating(true)
    try {
      const { questions: newQs } = await quizAPI.generate(genText, 5, 'mixed')
      setQuestions(newQs); setCurrent(0); setSelected(null); setAnswers([]); setDone(false); setTimer(30)
      setShowGen(false); startTime.current = Date.now()
    } catch (err) { alert('Generation failed: ' + err.message) }
    setGenerating(false)
  }

  const handleSelect = (i) => { if (selected !== null) return; setSelected(i) }
  const handleNext = (i) => {
    const s = i ?? selected
    const q = questions[current]
    setAnswers(p => [...p, { q:current, selected:s, correct: q.answer ?? q.ans }])
    if (current < questions.length-1) { setCurrent(p=>p+1); setSelected(null); setTimer(30) }
    else {
      setDone(true); addXP(50)
      const timeTaken = Math.round((Date.now() - startTime.current) / 1000)
      const score = answers.filter((a,i) => a.selected === (questions[i].answer ?? questions[i].ans)).length + (s === (q.answer ?? q.ans) ? 1 : 0)
      quizAPI.saveResult(score, questions.length, 'Quiz', timeTaken).catch(() => {})
    }
  }

  if (done) {
    const score = answers.filter((a,i) => a.selected === (questions[i]?.answer ?? questions[i]?.ans)).length
    const pct = Math.round(score/questions.length*100)
    const emoji = pct>=80?'🏆':pct>=60?'⭐':'📚'
    return (
      <div className="animate-fadeIn" style={{maxWidth:'520px',margin:'0 auto'}}>
        <div className="card" style={{textAlign:'center',padding:'48px 32px'}}>
          <div style={{fontSize:'52px',marginBottom:'16px'}}>{emoji}</div>
          <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:'3rem',fontWeight:800,marginBottom:'6px',letterSpacing:'-0.04em',color:pct>=80?'var(--green)':pct>=60?'var(--amber)':'var(--ink)'}}>{pct}%</h1>
          <p style={{fontSize:'15px',color:'var(--muted)',marginBottom:'20px'}}>{score}/{questions.length} correct · +50 XP earned</p>
          <div style={{width:'180px',margin:'0 auto 28px'}} className="progress-bar"><div className="progress-fill" style={{width:`${pct}%`}}/></div>
          <div style={{marginBottom:'24px',display:'flex',flexDirection:'column',gap:'8px',textAlign:'left',maxWidth:'380px',margin:'0 auto 24px'}}>
            {answers.map((a,i) => (
              <div key={i} style={{display:'flex',alignItems:'flex-start',gap:'10px',padding:'11px 14px',borderRadius:'12px',
                background:a.selected===a.correct?'rgba(34,197,94,0.05)':'rgba(239,68,68,0.05)',
                border:'1px solid',borderColor:a.selected===a.correct?'rgba(34,197,94,0.15)':'rgba(239,68,68,0.15)'}}>
                {a.selected===a.correct
                  ? <Check size={14} style={{color:'var(--green)',marginTop:'3px',flexShrink:0}}/>
                  : <X size={14} style={{color:'var(--red)',marginTop:'3px',flexShrink:0}}/>}
                <span style={{fontSize:'13px',color:'var(--ink3)'}}>{questions[i]?.question || questions[i]?.q}</span>
              </div>
            ))}
          </div>
          <button className="btn-primary" style={{padding:'12px 28px'}} onClick={()=>{setDone(false);setCurrent(0);setSelected(null);setAnswers([]);setTimer(30);startTime.current=Date.now()}}>
            <RotateCcw size={15}/> Retry Quiz
          </button>
        </div>
      </div>
    )
  }

  const q = questions[current]
  const qText = q?.question || q?.q
  const qOpts = q?.options || q?.opts || []
  const qAns = q?.answer ?? q?.ans ?? 0
  const timerPct = (timer/30)*100
  const timerColor = timer<=10?'var(--red)':timer<=20?'var(--amber)':'var(--primary)'

  return (
    <div className="animate-fadeIn" style={{maxWidth:'580px',margin:'0 auto'}}>
      <PageHeader
        title="Quiz"
        subtitle={`Question ${current+1} of ${questions.length}`}
        action={
          <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
            <button className="btn-ghost" style={{fontSize:'12px',padding:'7px 12px'}} onClick={()=>setShowGen(!showGen)}>
              <Sparkles size={13}/> Generate
            </button>
            {/* Timer ring */}
            <div style={{position:'relative',width:'48px',height:'48px'}}>
              <svg viewBox="0 0 48 48" style={{position:'absolute',inset:0,transform:'rotate(-90deg)'}}>
                <circle cx="24" cy="24" r="20" fill="none" stroke="var(--surface3)" strokeWidth="3"/>
                <circle cx="24" cy="24" r="20" fill="none" stroke={timerColor} strokeWidth="3"
                  strokeDasharray={`${timerPct * 1.257} 125.7`} strokeLinecap="round" style={{transition:'all 1s linear'}}/>
              </svg>
              <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:'15px',color:timerColor,fontFamily:"'Outfit',sans-serif"}}>
                {timer}
              </div>
            </div>
          </div>
        }
      />

      {showGen && (
        <div className="card animate-fadeIn" style={{marginBottom:'18px'}}>
          <textarea style={{height:'80px',resize:'none',marginBottom:'12px'}} placeholder="Paste text to generate quiz questions..." value={genText} onChange={e=>setGenText(e.target.value)}/>
          <button className="btn-primary" onClick={generateQuiz} disabled={generating||!genText.trim()}>
            {generating ? 'Generating...' : <><Sparkles size={14}/> Generate Quiz</>}
          </button>
        </div>
      )}

      {/* Progress */}
      <div className="progress-bar" style={{marginBottom:'22px'}}>
        <div className="progress-fill" style={{width:`${(current/questions.length)*100}%`}}/>
      </div>

      <div className="card animate-scaleIn" style={{marginBottom:'18px'}}>
        <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'18px'}}>
          <span className="badge badge-primary">{q?.type || 'MCQ'}</span>
          <span style={{fontSize:'12px',color:'var(--muted)',marginLeft:'auto'}}>Question {current+1}</span>
        </div>
        <p style={{fontSize:'16px',fontWeight:600,marginBottom:'20px',color:'var(--ink)',lineHeight:'1.5',fontFamily:"'Outfit',sans-serif"}}>{qText}</p>
        <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
          {qOpts.map((opt,i) => {
            let cls = 'quiz-option'
            if (selected !== null) {
              if (i===qAns) cls += ' correct'
              else if (i===selected && i!==qAns) cls += ' wrong'
            }
            return (
              <button key={i} className={cls} onClick={()=>handleSelect(i)} disabled={selected!==null}>
                <span style={{fontWeight:700,marginRight:'10px',fontSize:'12px',opacity:0.6}}>{String.fromCharCode(65+i)}.</span>{opt}
              </button>
            )
          })}
        </div>
      </div>

      {selected !== null && (
        <div className="animate-fadeIn" style={{marginTop:'4px'}}>
          <div style={{textAlign:'center',marginBottom:'14px',padding:'12px',borderRadius:'12px',
            background:selected===qAns?'rgba(34,197,94,0.08)':'rgba(239,68,68,0.08)',
            border:'1px solid',borderColor:selected===qAns?'rgba(34,197,94,0.2)':'rgba(239,68,68,0.2)'}}>
            <p style={{fontWeight:700,fontSize:'15px',color:selected===qAns?'var(--green)':'var(--red)'}}>
              {selected===qAns ? '✓ Correct!' : `✗ Correct answer: ${qOpts[qAns]}`}
            </p>
            {q?.explanation && <p style={{fontSize:'13px',color:'var(--muted)',marginTop:'6px'}}>{q.explanation}</p>}
          </div>
          <button className="btn-primary" style={{width:'100%',padding:'13px',fontSize:'14.5px',justifyContent:'center'}} onClick={()=>handleNext(selected)}>
            {current < questions.length-1 ? <>Next Question <ArrowRight size={15}/></> : 'See Results 🏆'}
          </button>
        </div>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   ANALYTICS PAGE
═══════════════════════════════════════════════════════ */
function AnalyticsPage() {
  const [data, setData] = useState(null)
  const defaultWeekly = [
    {day:'Mon',hours:0},{day:'Tue',hours:0},{day:'Wed',hours:0},
    {day:'Thu',hours:0},{day:'Fri',hours:0},{day:'Sat',hours:0},{day:'Sun',hours:0},
  ]

  useEffect(() => {
    analyticsAPI.dashboard().then(setData).catch(() => {})
  }, [])

  const weekly = data?.weekly || defaultWeekly
  const stats = data?.stats || { totalStudyHours:0, filesUploaded:0, quizzesTaken:0, avgQuizScore:0, currentXP:0, level:0 }
  const maxHours = Math.max(...weekly.map(d => d.hours), 1)

  const statCards = [
    { label:'Study Hours', value:`${stats.totalStudyHours}h`, icon:Clock, color:'var(--primary)', bg:'var(--primary-ll)', sub:'Total logged' },
    { label:'Quiz Average', value:`${stats.avgQuizScore}%`, icon:Target, color:'var(--green)', bg:'var(--green-l)', sub:`${stats.quizzesTaken} quizzes taken` },
    { label:'Files Uploaded', value:`${stats.filesUploaded}`, icon:Upload, color:'var(--secondary)', bg:'var(--cyan-l)', sub:'Total uploaded' },
    { label:'Current XP', value:`${stats.currentXP}`, icon:Zap, color:'var(--amber)', bg:'var(--amber-l)', sub:`Level ${stats.level}` },
  ]

  return (
    <div className="animate-fadeIn">
      <PageHeader title="Analytics" subtitle="Track your learning progress and performance over time"/>

      <div className="stagger" style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:'14px',marginBottom:'24px'}}>
        {statCards.map(({label,value,icon:Icon,color,bg,sub}) => (
          <div key={label} className="card card-hover" style={{padding:'22px'}}>
            <div className="stat-icon-wrap" style={{background:bg}}>
              <Icon size={19} style={{color}}/>
            </div>
            <p style={{fontFamily:"'Outfit',sans-serif",fontSize:'2rem',fontWeight:800,color:'var(--ink)',lineHeight:1,letterSpacing:'-0.03em'}}>{value}</p>
            <p style={{fontSize:'13px',color:'var(--ink3)',marginTop:'5px',fontWeight:500}}>{label}</p>
            <p style={{fontSize:'12px',color:'var(--muted)',marginTop:'3px'}}>{sub}</p>
          </div>
        ))}
      </div>

      {/* Weekly Chart */}
      <div className="card" style={{marginBottom:'18px'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'20px'}}>
          <div>
            <p style={{fontWeight:700,fontSize:'14px',color:'var(--ink)',fontFamily:"'Outfit',sans-serif"}}>Weekly Study Hours</p>
            <p style={{fontSize:'12px',color:'var(--muted)',marginTop:'3px'}}>Your study activity this week</p>
          </div>
          <span className="badge badge-primary">This Week</span>
        </div>
        <div style={{display:'flex',alignItems:'flex-end',gap:'8px',height:'120px'}}>
          {weekly.map(({day,hours},idx) => {
            const barH = (hours/maxHours)*90
            const isToday = new Date().getDay() === (idx+1)%7
            return (
              <div key={day} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:'6px',height:'100%',justifyContent:'flex-end'}}>
                <span style={{fontSize:'11px',color:hours>0?'var(--primary)':'var(--muted)',fontWeight:hours>0?700:400}}>{hours>0?`${hours}h`:''}</span>
                <div style={{width:'100%',position:'relative',minHeight:'6px',height:`${Math.max(barH,6)}px`,borderRadius:'8px 8px 4px 4px',overflow:'hidden',
                  background:isToday?'var(--primary-ll)':'var(--surface3)',
                  boxShadow:isToday?'0 2px 8px rgba(79,70,229,0.15)':'none'}}>
                  <div style={{position:'absolute',bottom:0,left:0,right:0,height:`${hours>0?65:0}%`,borderRadius:'inherit',
                    background:isToday?'linear-gradient(to top,var(--primary),#818CF8)':'linear-gradient(to top,rgba(79,70,229,0.3),rgba(79,70,229,0.15))',
                    transition:'height 0.7s cubic-bezier(0.4,0,0.2,1)'}}/>
                </div>
                <span style={{fontSize:'11px',color:isToday?'var(--primary)':'var(--muted)',fontWeight:isToday?700:400}}>{day}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Activity rings */}
      <div className="card">
        <p style={{fontWeight:700,fontSize:'14px',color:'var(--ink)',fontFamily:"'Outfit',sans-serif",marginBottom:'4px'}}>Performance Overview</p>
        <p style={{fontSize:'12px',color:'var(--muted)',marginBottom:'20px'}}>Your learning metrics at a glance</p>
        <div style={{display:'flex',flexDirection:'column',gap:'16px'}}>
          {[
            {name:'Files Analyzed',pct:Math.min((stats.filesUploaded/20)*100,100),color:'var(--primary)'},
            {name:'Quizzes Completed',pct:Math.min((stats.quizzesTaken/20)*100,100),color:'var(--secondary)'},
            {name:'Quiz Score Average',pct:stats.avgQuizScore,color:'var(--green)'},
            {name:'XP Progress',pct:Math.min((stats.currentXP/2000)*100,100),color:'var(--amber)'},
          ].map(({name,pct,color}) => (
            <div key={name}>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:'13.5px',marginBottom:'7px'}}>
                <span style={{color:'var(--ink2)',fontWeight:500}}>{name}</span>
                <span style={{fontWeight:700,color:pct>=80?'var(--green)':pct>=60?'var(--amber)':'var(--ink3)'}}>{Math.round(pct)}%</span>
              </div>
              <div className="progress-bar">
                <div style={{height:'100%',borderRadius:'99px',width:`${pct}%`,background:color,transition:'width 0.8s cubic-bezier(0.4,0,0.2,1)'}}/>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   GAMIFICATION PAGE
═══════════════════════════════════════════════════════ */
function GamificationPage({ user }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedBadge, setSelectedBadge] = useState(null)

  useEffect(() => {
    gamificationAPI.stats()
      .then(setData)
      .catch(() => setData({ badges: [], achievements: [] }))
      .finally(() => setLoading(false))
  }, [])

  const badges = data?.badges || []
  const achievements = data?.achievements || []

  return (
    <div className="animate-fadeIn">
      <PageHeader title="Gamification" subtitle="Earn XP, unlock badges, level up your learning journey"/>

      {/* Profile XP Card */}
      <div className="card" style={{marginBottom:'24px',background:'linear-gradient(135deg,rgba(79,70,229,0.07),rgba(139,92,246,0.04))',border:'1px solid rgba(79,70,229,0.12)',overflow:'visible'}}>
        <div style={{display:'flex',alignItems:'center',gap:'16px',marginBottom:'18px'}}>
          <div className="avatar" style={{width:'60px',height:'60px',fontSize:'22px',boxShadow:'0 6px 20px rgba(79,70,229,0.25)'}}>
            {user?.name?.[0]?.toUpperCase() || 'S'}
          </div>
          <div style={{flex:1}}>
            <h2 style={{fontFamily:"'Outfit',sans-serif",fontSize:'1.2rem'}}>{user?.name || 'Student'}</h2>
            <p style={{fontSize:'13px',color:'var(--muted)'}}>Level {Math.floor((user?.xp||0)/100)} Scholar</p>
          </div>
          <div style={{textAlign:'right'}}>
            <p style={{fontFamily:"'Outfit',sans-serif",fontSize:'2.2rem',fontWeight:800,color:'var(--amber)',lineHeight:1,letterSpacing:'-0.03em'}}>{user?.xp || 0}</p>
            <p style={{fontSize:'12px',color:'var(--muted)'}}>Total XP</p>
          </div>
        </div>
        <XPBar xp={user?.xp || 0}/>
        <p style={{fontSize:'12px',color:'var(--muted)',marginTop:'8px'}}>{100 - ((user?.xp||0) % 100)} XP to next level</p>
      </div>

      {/* Badges */}
      <div className="section-label">Badges</div>
      {loading ? (
        <p style={{fontSize:'13px',color:'var(--muted)',marginBottom:'24px'}}>Loading your badges...</p>
      ) : (
      <div className="stagger" style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:'12px',marginBottom:'24px'}}>
        {badges.map((b) => (
          <div key={b.name} className={`card card-hover`} onClick={() => setSelectedBadge(b)}
            style={{padding:'18px',textAlign:'center',opacity:b.earned?1:0.4,cursor:'pointer',
              background:b.earned?`linear-gradient(135deg,${b.color}0d,${b.color}06)`:'var(--surface)',
              borderColor:b.earned?`${b.color}20`:'var(--border)'}}>
            <div style={{fontSize:'28px',marginBottom:'10px'}}>{b.icon}</div>
            <p style={{fontWeight:700,fontSize:'13.5px',color:'var(--ink)',fontFamily:"'Outfit',sans-serif"}}>{b.name}</p>
            <p style={{fontSize:'12px',color:'var(--muted)',marginTop:'4px'}}>{b.desc}</p>
            {b.earned && <span className="badge badge-amber" style={{marginTop:'10px',display:'inline-flex'}}>Earned ✓</span>}
          </div>
        ))}
      </div>
      )}

      {/* Badge Detail Modal */}
      {selectedBadge && (
        <div onClick={() => setSelectedBadge(null)}
          style={{position:'fixed',inset:0,background:'rgba(15,15,25,0.5)',backdropFilter:'blur(4px)',
            display:'flex',alignItems:'center',justifyContent:'center',zIndex:1000,padding:'20px'}}>
          <div onClick={e => e.stopPropagation()} className="card animate-fadeIn"
            style={{maxWidth:'340px',width:'100%',padding:'28px',textAlign:'center',position:'relative'}}>
            <button onClick={() => setSelectedBadge(null)}
              style={{position:'absolute',top:'14px',right:'14px',background:'none',border:'none',cursor:'pointer',color:'var(--muted)'}}>
              <X size={18}/>
            </button>
            <div style={{fontSize:'44px',marginBottom:'12px'}}>{selectedBadge.icon}</div>
            <h3 style={{fontFamily:"'Outfit',sans-serif",fontSize:'1.15rem',fontWeight:800,marginBottom:'6px'}}>{selectedBadge.name}</h3>
            <p style={{fontSize:'13px',color:'var(--muted)',marginBottom:'18px'}}>{selectedBadge.desc}</p>

            {selectedBadge.earned ? (
              <span className="badge badge-amber" style={{fontSize:'13px',padding:'8px 18px'}}>Earned ✓</span>
            ) : (
              <>
                <div className="progress-bar" style={{height:'7px',marginBottom:'8px'}}>
                  <div className="progress-fill" style={{width:`${Math.min(100,(selectedBadge.current/selectedBadge.target)*100)}%`,background:selectedBadge.color}}/>
                </div>
                <p style={{fontSize:'13px',color:'var(--ink2)',fontWeight:600}}>
                  {selectedBadge.current} / {selectedBadge.target} {selectedBadge.unit}
                </p>
                <p style={{fontSize:'12px',color:'var(--muted)',marginTop:'4px'}}>Keep going — you're not there yet!</p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Achievements */}
      <div className="section-label">Achievements</div>
      <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
        {achievements.map(({title,desc,xp,done,progress,total}) => (
          <div key={title} className="achievement-item">
            <div className="icon-wrap" style={{background:done?'var(--green-l)':'var(--primary-ll)'}}>
              {done
                ? <Check size={16} style={{color:'var(--green)'}}/>
                : <Target size={16} style={{color:'var(--primary)'}}/>}
            </div>
            <div style={{flex:1}}>
              <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'3px'}}>
                <p style={{fontWeight:600,fontSize:'14px',color:'var(--ink)',fontFamily:"'Outfit',sans-serif"}}>{title}</p>
                <span className="badge badge-amber">+{xp} XP</span>
              </div>
              <p style={{fontSize:'12.5px',color:'var(--muted)'}}>{desc}</p>
              {!done && progress !== undefined && (
                <div style={{marginTop:'8px'}}>
                  <div className="progress-bar" style={{height:'5px'}}>
                    <div className="progress-fill" style={{width:`${(progress/total)*100}%`}}/>
                  </div>
                  <p style={{fontSize:'11.5px',color:'var(--muted)',marginTop:'4px'}}>{progress}/{total}</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   VOICE PAGE
═══════════════════════════════════════════════════════ */
function VoicePage({ addXP }) {
  const [recording, setRecording] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [processing, setProcessing] = useState(false)

  const toggleRec = async () => {
    if (recording) {
      setRecording(false); setProcessing(true)
      await new Promise(r=>setTimeout(r,2000))
      setTranscript('Neural networks are computational systems inspired by biological neural networks. They consist of layers of interconnected nodes, where each connection has a weight that adjusts during learning. The network processes input data through these layers, applying transformations to produce an output.')
      setProcessing(false); addXP(25)
    } else { setRecording(true); setTranscript('') }
  }

  return (
    <div className="animate-fadeIn" style={{maxWidth:'560px',margin:'0 auto'}}>
      <PageHeader title="Voice Learning" subtitle="Record lectures — AI transcribes and summarizes automatically"/>

      <div className="card" style={{textAlign:'center',padding:'52px 32px',marginBottom:'18px',overflow:'hidden',position:'relative'}}>
        <div style={{position:'absolute',top:0,left:0,right:0,bottom:0,background:recording?'radial-gradient(circle at center,rgba(239,68,68,0.04) 0%,transparent 70%)':'transparent',transition:'all 0.5s'}}/>

        <div style={{position:'relative',zIndex:1}}>
          {/* Ripple effect when recording */}
          {recording && (
            <div style={{position:'absolute',top:'50%',left:'50%',transform:'translate(-50%,-80px)'}}>
              {[1,2,3].map(i => (
                <div key={i} style={{position:'absolute',top:'50%',left:'50%',transform:'translate(-50%,-50%)',
                  width:'80px',height:'80px',borderRadius:'50%',border:'2px solid rgba(239,68,68,0.2)',
                  animation:`ripple ${i*0.6+0.6}s ease-out ${i*0.2}s infinite`}}/>
              ))}
            </div>
          )}

          <div style={{width:'88px',height:'88px',borderRadius:'50%',margin:'0 auto 24px',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',transition:'all 0.3s',
            background:recording?'linear-gradient(135deg,rgba(239,68,68,0.12),rgba(239,68,68,0.07))':'linear-gradient(135deg,var(--primary-ll),rgba(139,92,246,0.08))',
            border:`2px solid ${recording?'rgba(239,68,68,0.3)':'rgba(79,70,229,0.2)'}`,
            boxShadow:recording?'0 0 0 8px rgba(239,68,68,0.06)':'0 0 0 8px rgba(79,70,229,0.04)',
            position:'relative',zIndex:2}}
            onClick={toggleRec}>
            <Mic size={35} style={{color:recording?'var(--red)':'var(--primary)'}}/>
          </div>

          <p style={{fontWeight:700,fontSize:'16px',color:'var(--ink)',fontFamily:"'Outfit',sans-serif"}}>{recording ? '● Recording...' : 'Tap to Record'}</p>
          <p style={{fontSize:'13.5px',color:'var(--muted)',marginTop:'6px'}}>{recording ? 'Speak clearly near your microphone' : 'Record lectures, notes, or verbal questions'}</p>

          {recording && (
            <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'4px',marginTop:'20px'}}>
              {[...Array(11)].map((_,i) => (
                <div key={i} style={{width:'4px',borderRadius:'2px',background:'var(--red)',
                  height:`${12+Math.sin(i*0.9)*10+8}px`,
                  animation:`pulse ${0.5+i*0.08}s ease-in-out infinite alternate`}}/>
              ))}
            </div>
          )}
        </div>
      </div>

      {processing && (
        <div className="card" style={{textAlign:'center',padding:'28px',marginBottom:'16px'}}>
          <div className="animate-spin" style={{width:'32px',height:'32px',borderRadius:'50%',border:'3px solid var(--surface3)',borderTopColor:'var(--primary)',margin:'0 auto 14px'}}/>
          <p style={{color:'var(--ink3)',fontWeight:500}}>Transcribing with Whisper AI...</p>
          <p style={{fontSize:'12.5px',color:'var(--muted)',marginTop:'4px'}}>This usually takes a few seconds</p>
        </div>
      )}

      {transcript && (
        <div className="card animate-fadeIn">
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'14px'}}>
            <p style={{fontWeight:700,fontSize:'14px',color:'var(--ink)',fontFamily:"'Outfit',sans-serif"}}>Transcript</p>
            <span className="badge badge-violet">Whisper AI</span>
          </div>
          <div style={{borderRadius:'12px',padding:'16px',fontFamily:"'JetBrains Mono',monospace",fontSize:'13px',lineHeight:'1.7',background:'var(--surface2)',color:'var(--ink3)',border:'1px solid var(--border)'}}>
            {transcript}
          </div>
          <div style={{display:'flex',gap:'10px',marginTop:'16px',flexWrap:'wrap'}}>
            <button className="btn-primary" style={{fontSize:'12.5px',padding:'8px 16px'}}>Summarize</button>
            <button className="btn-ghost" style={{fontSize:'12.5px',padding:'8px 16px'}}>Generate Quiz</button>
            <button className="btn-ghost" style={{fontSize:'12.5px',padding:'8px 16px'}}>Copy</button>
          </div>
        </div>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   OCR PAGE
═══════════════════════════════════════════════════════ */
function OCRPage({ addXP }) {
  const [imgFile, setImgFile] = useState(null)
  const [imgPreview, setImgPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const ref = useRef()

  const handleFile = (file) => {
    setImgFile(file); setResult(null)
    const reader = new FileReader()
    reader.onload = e => setImgPreview(e.target.result)
    reader.readAsDataURL(file)
  }

  const process = async () => {
    if (!imgFile) return
    setLoading(true)
    try {
      const { text, confidence, wordCount } = await ocrAPI.extract(imgFile)
      setResult({ text, confidence, wordCount }); addXP(20)
    } catch (err) {
      setResult({ text: 'OCR failed: ' + err.message, confidence: 0, wordCount: 0 })
    }
    setLoading(false)
  }

  return (
    <div className="animate-fadeIn" style={{maxWidth:'560px',margin:'0 auto'}}>
      <PageHeader title="OCR / Image Reader" subtitle="Extract text from images, photos of textbooks, or handwritten notes"/>

      <div className="upload-zone" style={{padding:'44px 32px',textAlign:'center',marginBottom:'18px'}}
        onClick={()=>ref.current.click()}>
        <div style={{width:'64px',height:'64px',borderRadius:'20px',background:'linear-gradient(135deg,rgba(79,70,229,0.1),rgba(139,92,246,0.07))',border:'1px solid rgba(79,70,229,0.15)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 18px'}}>
          <Image size={28} style={{color:'var(--primary)'}} className="animate-float"/>
        </div>
        <p style={{fontWeight:700,fontSize:'15px',color:'var(--ink)',marginBottom:'7px',fontFamily:"'Outfit',sans-serif"}}>Drop an image or click to upload</p>
        <p style={{fontSize:'13px',color:'var(--muted)',marginBottom:'20px'}}>PNG, JPG, WEBP — photos of notes, textbooks, diagrams</p>
        <button className="btn-primary" onClick={e => { e.stopPropagation(); ref.current.click() }}>Choose Image</button>
        <input ref={ref} type="file" style={{display:'none'}} accept="image/*" onChange={e=>handleFile(e.target.files[0])}/>
      </div>

      {imgFile && (
        <div className="card animate-fadeIn" style={{marginBottom:'16px'}}>
          {imgPreview && (
            <img src={imgPreview} alt="Preview" style={{width:'100%',borderRadius:'12px',maxHeight:'200px',objectFit:'cover',marginBottom:'14px'}}/>
          )}
          <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'14px'}}>
            <Image size={15} style={{color:'var(--primary)'}}/>
            <span style={{fontSize:'13.5px',fontWeight:500,color:'var(--ink)',flex:1,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{imgFile.name}</span>
            <span className="badge badge-green">Ready</span>
          </div>
          <button className="btn-primary" style={{width:'100%',justifyContent:'center'}} onClick={process} disabled={loading}>
            {loading ? (
              <span style={{display:'flex',alignItems:'center',gap:'8px'}}>
                <div className="animate-spin" style={{width:'14px',height:'14px',border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'#fff',borderRadius:'50%'}}/>
                Extracting text...
              </span>
            ) : 'Extract Text (OCR)'}
          </button>
        </div>
      )}

      {result && (
        <div className="card animate-fadeIn">
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'14px'}}>
            <p style={{fontWeight:700,fontSize:'14px',color:'var(--ink)',fontFamily:"'Outfit',sans-serif"}}>Extracted Text</p>
            <div style={{display:'flex',gap:'6px'}}>
              {result.confidence > 0 && <span className="badge badge-green">{result.confidence}% accuracy</span>}
              <span className="badge badge-violet">Tesseract.js</span>
            </div>
          </div>
          <div style={{borderRadius:'12px',padding:'16px',fontFamily:"'JetBrains Mono',monospace",fontSize:'13px',lineHeight:'1.7',background:'var(--surface2)',color:'var(--ink3)',border:'1px solid var(--border)',maxHeight:'220px',overflowY:'auto'}}>
            {result.text}
          </div>
          {result.wordCount > 0 && <p style={{fontSize:'12px',color:'var(--muted)',marginTop:'8px'}}>{result.wordCount} words extracted</p>}
          <div style={{display:'flex',gap:'10px',marginTop:'16px'}}>
            <button className="btn-primary" style={{fontSize:'12.5px',padding:'8px 16px'}}>Send to AI Tutor</button>
            <button className="btn-ghost" style={{fontSize:'12.5px',padding:'8px 16px'}}>Make Flashcards</button>
          </div>
        </div>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   WHITEBOARD PAGE
═══════════════════════════════════════════════════════ */
function WhiteboardPage() {
  const [tool, setTool] = useState('pen')
  const [strokeColor, setStrokeColor] = useState('#4F46E5')
  const [strokeWidth, setStrokeWidth] = useState(2)
  const [drawing, setDrawing] = useState(false)
  const [paths, setPaths] = useState([])
  const [current, setCurrent] = useState([])
  const [texts, setTexts] = useState([])
  const [shapes, setShapes] = useState([])
  const [arrows, setArrows] = useState([])
  const [analyzing, setAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState('')
  const [shapeMenuOpen, setShapeMenuOpen] = useState(false)
  const [selected, setSelected] = useState(null) // {kind:'shape'|'arrow'|'text', id}
  const canvasRef = useRef()
  const dragRef = useRef(null)

  const getPos = (e) => {
    const r = canvasRef.current.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    return [clientX-r.left, clientY-r.top]
  }
  const start = (e) => { e.preventDefault(); setDrawing(true); setCurrent([getPos(e)]); setSelected(null) }
  const move = (e) => { e.preventDefault(); if (!drawing) return; setCurrent(p=>[...p,getPos(e)]) }
  const end = () => { if (drawing) { setPaths(p=>[...p,{points:current,color:strokeColor,width:strokeWidth}]); setCurrent([]); setDrawing(false) } }
  const clear = () => { setPaths([]); setCurrent([]); setTexts([]); setShapes([]); setArrows([]); setAnalysis(''); setSelected(null) }
  const toSVGPath = (pts) => pts.length < 2 ? '' : `M ${pts[0][0]} ${pts[0][1]} ` + pts.slice(1).map(p=>`L ${p[0]} ${p[1]}`).join(' ')

  const colors = ['#4F46E5','#06B6D4','#22C55E','#F59E0B','#EF4444','#8B5CF6','#0F172A']

  const addText = () => {
    const value = window.prompt('Enter text:')
    if (!value) return
    setTexts(t => [...t, { id: Date.now(), value, x: 60 + t.length * 20, y: 60 + t.length * 20, color: strokeColor }])
  }

  const shapeTypes = [
    { type: 'rect', label: 'Rectangle', icon: '▭' },
    { type: 'circle', label: 'Circle', icon: '●' },
    { type: 'triangle', label: 'Triangle', icon: '▲' },
    { type: 'diamond', label: 'Diamond', icon: '◆' },
    { type: 'line', label: 'Line', icon: '―' },
  ]

  const addShape = (type) => {
    const id = Date.now()
    setShapes(s => [...s, { id, type, x: 80 + s.length * 30, y: 80 + s.length * 30, size: 70, color: strokeColor }])
    setShapeMenuOpen(false)
    setSelected({ kind: 'shape', id })
  }

  const addArrow = () => {
    const id = Date.now()
    setArrows(a => [...a, { id, x1: 80, y1: 200 + a.length * 40, x2: 220, y2: 200 + a.length * 40, color: strokeColor }])
    setSelected({ kind: 'arrow', id })
  }

  // ─── Drag & Resize ───
  const beginDrag = (e, payload) => {
    e.preventDefault(); e.stopPropagation()
    const [px, py] = getPos(e)
    dragRef.current = { ...payload, startX: px, startY: py }
    setSelected({ kind: payload.kind, id: payload.id })
  }

  const onCanvasPointerMove = (e) => {
    if (!dragRef.current) { move(e); return }
    e.preventDefault()
    const [px, py] = getPos(e)
    const dx = px - dragRef.current.startX
    const dy = py - dragRef.current.startY
    const d = dragRef.current

    if (d.mode === 'move-shape') {
      setShapes(list => list.map(s => s.id === d.id ? { ...s, x: d.origX + dx, y: d.origY + dy } : s))
    } else if (d.mode === 'resize-shape') {
      setShapes(list => list.map(s => s.id === d.id ? { ...s, size: Math.max(24, d.origSize + Math.max(dx, dy)) } : s))
    } else if (d.mode === 'move-text') {
      setTexts(list => list.map(t => t.id === d.id ? { ...t, x: d.origX + dx, y: d.origY + dy } : t))
    } else if (d.mode === 'move-arrow') {
      setArrows(list => list.map(a => a.id === d.id
        ? { ...a, x1: d.origX1 + dx, y1: d.origY1 + dy, x2: d.origX2 + dx, y2: d.origY2 + dy } : a))
    } else if (d.mode === 'arrow-endpoint-1') {
      setArrows(list => list.map(a => a.id === d.id ? { ...a, x1: d.origX1 + dx, y1: d.origY1 + dy } : a))
    } else if (d.mode === 'arrow-endpoint-2') {
      setArrows(list => list.map(a => a.id === d.id ? { ...a, x2: d.origX2 + dx, y2: d.origY2 + dy } : a))
    }
  }
  const onCanvasPointerUp = () => { if (dragRef.current) { dragRef.current = null } else { end() } }

  const startMoveShape = (e, s) => beginDrag(e, { kind:'shape', id: s.id, mode:'move-shape', origX: s.x, origY: s.y })
  const startResizeShape = (e, s) => beginDrag(e, { kind:'shape', id: s.id, mode:'resize-shape', origSize: s.size })
  const startMoveText = (e, t) => beginDrag(e, { kind:'text', id: t.id, mode:'move-text', origX: t.x, origY: t.y })
  const startMoveArrow = (e, a) => beginDrag(e, { kind:'arrow', id: a.id, mode:'move-arrow', origX1:a.x1, origY1:a.y1, origX2:a.x2, origY2:a.y2 })
  const startArrowEndpoint = (e, a, which) => beginDrag(e, { kind:'arrow', id: a.id, mode: which===1?'arrow-endpoint-1':'arrow-endpoint-2', origX1:a.x1, origY1:a.y1, origX2:a.x2, origY2:a.y2 })

  const exportPNG = () => {
    const svgEl = canvasRef.current
    const svgData = new XMLSerializer().serializeToString(svgEl)
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)
    const img = new window.Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = svgEl.clientWidth
      canvas.height = svgEl.clientHeight
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0)
      URL.revokeObjectURL(url)
      const link = document.createElement('a')
      link.download = `whiteboard-${Date.now()}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    }
    img.src = url
  }

  const aiAnalyze = async () => {
    if (paths.length === 0 && texts.length === 0 && shapes.length === 0 && arrows.length === 0) {
      setAnalysis('Draw something on the board first, then try AI Analyze.')
      return
    }
    setAnalyzing(true)
    setAnalysis('')
    try {
      const description = `A whiteboard sketch with ${paths.length} freehand strokes, ${shapes.length} shapes, ${arrows.length} arrows, and these text labels: ${texts.map(t=>t.value).join(', ') || 'none'}.`
      const res = await chatAPI.send(`Here is a description of a whiteboard diagram I drew: ${description} Based on this, give a short interpretation of what kind of diagram/structure this might represent and one suggestion to make it clearer.`)
      setAnalysis(res.reply || res.message || 'Analysis complete.')
    } catch (err) {
      setAnalysis('Could not analyze right now: ' + err.message)
    }
    setAnalyzing(false)
  }

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Smart Whiteboard"
        subtitle="Draw diagrams, mindmaps, and flowcharts — click any shape/text/arrow to drag it"
        action={
          <div style={{display:'flex',gap:'8px',flexWrap:'wrap',alignItems:'center'}}>
            {['pen','eraser'].map(t => (
              <button key={t} className={tool===t?'btn-soft':'btn-ghost'} style={{fontSize:'12.5px',padding:'7px 14px'}} onClick={()=>setTool(t)}>
                {t==='pen'?'✏️ Pen':'🧹 Eraser'}
              </button>
            ))}
            <button className="btn-ghost" style={{fontSize:'12.5px',padding:'7px 14px',color:'var(--red)',borderColor:'rgba(239,68,68,0.3)'}} onClick={clear}>Clear</button>
          </div>
        }
      />

      <div className="card" style={{marginBottom:'14px',padding:0,overflow:'hidden'}}>
        {/* Toolbar */}
        <div style={{padding:'12px 16px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',gap:'12px',flexWrap:'wrap'}}>
          <div style={{display:'flex',gap:'6px',alignItems:'center'}}>
            {colors.map(c => (
              <button key={c} onClick={()=>setStrokeColor(c)}
                style={{width:'22px',height:'22px',borderRadius:'50%',background:c,border:`2px solid ${strokeColor===c?'var(--ink)':'transparent'}`,cursor:'pointer',transition:'all 0.15s',transform:strokeColor===c?'scale(1.2)':'scale(1)'}}/>
            ))}
          </div>
          <div style={{display:'flex',alignItems:'center',gap:'8px',marginLeft:'auto'}}>
            <span style={{fontSize:'12px',color:'var(--muted)'}}>Size:</span>
            {[1,2,4,6].map(w => (
              <button key={w} onClick={()=>setStrokeWidth(w)}
                style={{width:'20px',height:'20px',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',
                  background:strokeWidth===w?'var(--primary)':'var(--surface3)',border:'none'}}>
                <div style={{width:`${w+1}px`,height:`${w+1}px`,borderRadius:'50%',background:strokeWidth===w?'#fff':'var(--muted)'}}/>
              </button>
            ))}
          </div>
        </div>

        <svg ref={canvasRef}
          style={{width:'100%',height:'55vh',cursor:tool==='pen'?'crosshair':'cell',display:'block',touchAction:'none',background:'#fff'}}
          onMouseDown={start} onMouseMove={onCanvasPointerMove} onMouseUp={onCanvasPointerUp} onMouseLeave={onCanvasPointerUp}
          onTouchStart={start} onTouchMove={onCanvasPointerMove} onTouchEnd={onCanvasPointerUp}>
          <defs>
            <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(148,163,184,0.15)" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)"/>
          {paths.map((path,i) => (
            <path key={i} d={toSVGPath(path.points)} stroke={path.color} strokeWidth={path.width} fill="none" strokeLinecap="round" strokeLinejoin="round"/>
          ))}
          {current.length > 1 && (
            <path d={toSVGPath(current)} stroke={strokeColor} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round"/>
          )}
          {shapes.map(s => {
            const cx = s.x + s.size/2, cy = s.y + s.size/2
            const isSel = selected?.kind==='shape' && selected.id===s.id
            let shapeEl
            if (s.type === 'circle') shapeEl = <circle cx={cx} cy={cy} r={s.size/2} fill="none" stroke={s.color} strokeWidth="2"/>
            else if (s.type === 'triangle') shapeEl = <polygon points={`${cx},${s.y} ${s.x},${s.y+s.size} ${s.x+s.size},${s.y+s.size}`} fill="none" stroke={s.color} strokeWidth="2"/>
            else if (s.type === 'diamond') shapeEl = <polygon points={`${cx},${s.y} ${s.x+s.size},${cy} ${cx},${s.y+s.size} ${s.x},${cy}`} fill="none" stroke={s.color} strokeWidth="2"/>
            else if (s.type === 'line') shapeEl = <line x1={s.x} y1={cy} x2={s.x+s.size} y2={cy} stroke={s.color} strokeWidth="2"/>
            else shapeEl = <rect x={s.x} y={s.y} width={s.size} height={s.size} fill="none" stroke={s.color} strokeWidth="2" rx="6"/>
            return (
              <g key={s.id} style={{cursor:'move'}}
                onMouseDown={e => startMoveShape(e, s)} onTouchStart={e => startMoveShape(e, s)}>
                {/* invisible wider hit area for easy grabbing */}
                <rect x={s.x-6} y={s.y-6} width={s.size+12} height={s.size+12} fill="transparent"/>
                {shapeEl}
                {isSel && (
                  <>
                    <rect x={s.x-4} y={s.y-4} width={s.size+8} height={s.size+8} fill="none" stroke="#94A3B8" strokeDasharray="4 3" strokeWidth="1"/>
                    <rect x={s.x+s.size-7} y={s.y+s.size-7} width="14" height="14" rx="3" fill="#fff" stroke={s.color} strokeWidth="2"
                      style={{cursor:'nwse-resize'}}
                      onMouseDown={e => startResizeShape(e, s)} onTouchStart={e => startResizeShape(e, s)}/>
                  </>
                )}
              </g>
            )
          })}
          {arrows.map(a => {
            const isSel = selected?.kind==='arrow' && selected.id===a.id
            return (
              <g key={a.id}>
                <line x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} stroke="transparent" strokeWidth="16" style={{cursor:'move'}}
                  onMouseDown={e => startMoveArrow(e, a)} onTouchStart={e => startMoveArrow(e, a)}/>
                <line x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} stroke={a.color} strokeWidth="2" pointerEvents="none"/>
                <polygon points={`${a.x2},${a.y2} ${a.x2-10},${a.y2-5} ${a.x2-10},${a.y2+5}`} fill={a.color} pointerEvents="none"/>
                {isSel && (
                  <>
                    <circle cx={a.x1} cy={a.y1} r="7" fill="#fff" stroke={a.color} strokeWidth="2" style={{cursor:'grab'}}
                      onMouseDown={e => startArrowEndpoint(e, a, 1)} onTouchStart={e => startArrowEndpoint(e, a, 1)}/>
                    <circle cx={a.x2} cy={a.y2} r="7" fill="#fff" stroke={a.color} strokeWidth="2" style={{cursor:'grab'}}
                      onMouseDown={e => startArrowEndpoint(e, a, 2)} onTouchStart={e => startArrowEndpoint(e, a, 2)}/>
                  </>
                )}
              </g>
            )
          })}
          {texts.map(t => (
            <text key={t.id} x={t.x} y={t.y} fill={t.color} fontSize="15" fontFamily="'Plus Jakarta Sans',sans-serif" fontWeight="600"
              style={{cursor:'move'}} onMouseDown={e => startMoveText(e, t)} onTouchStart={e => startMoveText(e, t)}>{t.value}</text>
          ))}
          {paths.length === 0 && current.length === 0 && texts.length === 0 && shapes.length === 0 && arrows.length === 0 && (
            <text x="50%" y="50%" textAnchor="middle" fill="rgba(148,163,184,0.4)" fontSize="14" fontFamily="'Plus Jakarta Sans',sans-serif">Start drawing here...</text>
          )}
        </svg>
      </div>

      <div style={{display:'flex',gap:'8px',flexWrap:'wrap',position:'relative'}}>
        <button className="btn-ghost" style={{fontSize:'12.5px',padding:'8px 14px'}} onClick={addText}>Add Text</button>
        <div style={{position:'relative'}}>
          <button className="btn-ghost" style={{fontSize:'12.5px',padding:'8px 14px'}} onClick={()=>setShapeMenuOpen(o=>!o)}>Add Shape</button>
          {shapeMenuOpen && (
            <div style={{position:'absolute',bottom:'calc(100% + 8px)',left:0,background:'var(--surface)',border:'1px solid var(--border)',
              borderRadius:'12px',boxShadow:'0 8px 24px rgba(0,0,0,0.12)',padding:'6px',zIndex:20,minWidth:'150px'}}>
              {shapeTypes.map(st => (
                <button key={st.type} onClick={()=>addShape(st.type)}
                  style={{display:'flex',alignItems:'center',gap:'10px',width:'100%',padding:'8px 12px',background:'none',border:'none',
                    borderRadius:'8px',cursor:'pointer',fontSize:'13px',color:'var(--ink)',textAlign:'left'}}
                  onMouseEnter={e=>e.currentTarget.style.background='var(--surface2)'}
                  onMouseLeave={e=>e.currentTarget.style.background='none'}>
                  <span style={{fontSize:'15px',width:'18px',textAlign:'center'}}>{st.icon}</span>{st.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <button className="btn-ghost" style={{fontSize:'12.5px',padding:'8px 14px'}} onClick={addArrow}>Add Arrow</button>
        <button className="btn-ghost" style={{fontSize:'12.5px',padding:'8px 14px'}} onClick={exportPNG}>Export PNG</button>
        <button className="btn-ghost" style={{fontSize:'12.5px',padding:'8px 14px'}} onClick={aiAnalyze} disabled={analyzing}>
          {analyzing ? 'Analyzing...' : 'AI Analyze'}
        </button>
      </div>

      {(shapes.length > 0 || arrows.length > 0) && (
        <p style={{fontSize:'12px',color:'var(--muted)',marginTop:'10px'}}>
          💡 Click any shape or arrow to select it — drag the body to move it, drag the corner/endpoint handles to resize.
        </p>
      )}

      {analysis && (
        <div className="card animate-fadeIn" style={{marginTop:'14px',padding:'16px 20px'}}>
          <p style={{fontWeight:700,fontSize:'13px',color:'var(--ink)',marginBottom:'6px',fontFamily:"'Outfit',sans-serif"}}>AI Analysis</p>
          <p style={{fontSize:'13px',color:'var(--ink3)',lineHeight:'1.6'}}>{analysis}</p>
        </div>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   GROUPS PAGE
═══════════════════════════════════════════════════════ */
function GroupsPage({ user }) {
  const [groups] = useState([
    {id:1,name:'CS301 Study Group',members:['Ali','Mona','Ahmed','Sara'],files:5,active:true},
    {id:2,name:'ML Research Club',members:['Youssef','Nour','Omar'],files:12,active:true},
    {id:3,name:'Algorithms Practice',members:['Hana','Karim'],files:3,active:false},
  ])
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Study Groups"
        subtitle="Collaborate with peers and learn together"
        action={
          <button className="btn-primary" style={{fontSize:'13px',padding:'10px 18px'}} onClick={()=>setShowCreate(true)}>
            <Plus size={14}/> Create Group
          </button>
        }
      />

      {showCreate && (
        <div className="card animate-fadeIn" style={{marginBottom:'18px',border:'1px solid rgba(79,70,229,0.15)',background:'var(--primary-ll)'}}>
          <p style={{fontWeight:700,fontSize:'14px',color:'var(--ink)',marginBottom:'14px',fontFamily:"'Outfit',sans-serif"}}>New Study Group</p>
          <input placeholder="Group name (e.g. CS301 Study Group)" value={newName} onChange={e=>setNewName(e.target.value)} style={{marginBottom:'12px'}}/>
          <div style={{display:'flex',gap:'10px'}}>
            <button className="btn-primary" style={{fontSize:'13px',padding:'9px 18px'}}>Create Group</button>
            <button className="btn-ghost" style={{fontSize:'13px',padding:'9px 18px'}} onClick={()=>setShowCreate(false)}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
        {groups.map(g => (
          <div key={g.id} className="card card-hover" style={{padding:'20px'}}>
            <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:'14px'}}>
              <div>
                <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'5px'}}>
                  <h3 style={{fontFamily:"'Outfit',sans-serif"}}>{g.name}</h3>
                  <span className={`badge ${g.active ? 'badge-green' : 'badge-gray'}`}>{g.active ? 'Active' : 'Quiet'}</span>
                </div>
                <p style={{fontSize:'12.5px',color:'var(--muted)'}}>{g.members.length} members · {g.files} files shared</p>
              </div>
              <button className="btn-soft" style={{fontSize:'12.5px',padding:'7px 16px',flexShrink:0}}>Join</button>
            </div>
            <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
              {g.members.map(m => (
                <div key={m} className="avatar" style={{width:'32px',height:'32px',fontSize:'12px'}} title={m}>{m[0]}</div>
              ))}
              <span style={{fontSize:'12px',color:'var(--muted)',marginLeft:'4px'}}>{g.members.join(', ')}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   PLANNER PAGE
═══════════════════════════════════════════════════════ */
function PlannerPage({ addXP }) {
  const [goal, setGoal] = useState('')
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)

  const generate = async () => {
    if (!goal.trim()) return
    setLoading(true)
    try {
      const examDate = new Date()
      examDate.setDate(examDate.getDate() + 7)
      const { plan: result } = await plannerAPI.generate(goal, examDate.toISOString().split('T')[0], 2)
      const planArr = Array.isArray(result) ? result : (result?.plan || [])
      setPlan(planArr); addXP(15)
    } catch {
      setPlan([
        {day:1,focus:'Foundations',tasks:['Review fundamentals','Read chapters 1-3','Create summary notes']},
        {day:2,focus:'Core Concepts',tasks:['Practice problems','Watch video lectures','Make flashcards']},
        {day:3,focus:'Deep Dive',tasks:['Take practice quiz','Identify weak areas','Focus review session']},
        {day:4,focus:'Application',tasks:['Deep dive on weak topics','Group study session','Q&A preparation']},
        {day:5,focus:'Testing',tasks:['Full mock exam','Review mistakes','Final summary review']},
        {day:6,focus:'Light Review',tasks:['Light review only','Rest and healthy sleep','Stay hydrated']},
        {day:7,focus:'Exam Day!',tasks:['Arrive early','Stay calm','Trust your preparation ✓']},
      ]); addXP(15)
    }
    setLoading(false)
  }

  const dayColors = ['var(--primary)','var(--secondary)','var(--accent)','var(--green)','var(--amber)','var(--violet)','#EF4444']

  return (
    <div className="animate-fadeIn">
      <PageHeader title="Study Planner" subtitle="AI creates your personalized study schedule based on your goals"/>

      <div className="card" style={{marginBottom:'20px'}}>
        <label style={{display:'block',fontSize:'13px',fontWeight:600,color:'var(--ink3)',marginBottom:'10px'}}>What's your study goal?</label>
        <textarea style={{height:'110px',resize:'none',background:'var(--surface2)'}}
          placeholder={`e.g. "My Machine Learning exam is in 7 days. I need to cover neural networks, gradient descent, and CNNs."`}
          value={goal} onChange={e=>setGoal(e.target.value)}/>
        <button className="btn-primary" style={{marginTop:'14px'}} onClick={generate} disabled={loading || !goal.trim()}>
          {loading ? (
            <span style={{display:'flex',alignItems:'center',gap:'8px'}}>
              <div className="animate-spin" style={{width:'14px',height:'14px',border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'#fff',borderRadius:'50%'}}/>
              Creating plan...
            </span>
          ) : <><Sparkles size={14}/> Generate Study Plan</>}
        </button>
      </div>

      {plan && (
        <div className="animate-fadeUp stagger" style={{display:'flex',flexDirection:'column',gap:'10px'}}>
          <div className="section-label">Your 7-Day Plan</div>
          {plan.map((item, idx) => {
            const dayNum = item.day ?? idx+1
            const tasks = item.tasks || []
            const focus = item.focus || `Day ${dayNum}`
            const color = dayColors[(dayNum-1) % dayColors.length]
            return (
              <div key={dayNum} className="card" style={{padding:'18px 20px',borderLeft:`3px solid ${color}`}}>
                <div style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'12px'}}>
                  <div style={{width:'34px',height:'34px',borderRadius:'10px',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:800,fontSize:'13px',color:'#fff',background:color,flexShrink:0,fontFamily:"'Outfit',sans-serif"}}>D{dayNum}</div>
                  <h3 style={{fontFamily:"'Outfit',sans-serif",fontWeight:600,fontSize:'14.5px',color:'var(--ink)'}}>{focus}</h3>
                </div>
                <div style={{display:'flex',flexDirection:'column',gap:'6px'}}>
                  {tasks.map((t,i) => (
                    <div key={i} style={{display:'flex',alignItems:'center',gap:'10px',fontSize:'13.5px',color:'var(--ink3)'}}>
                      <div style={{width:'6px',height:'6px',borderRadius:'50%',background:color,flexShrink:0}}/>
                      {t}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   EXAM PAGE
═══════════════════════════════════════════════════════ */
function ExamPage({ addXP }) {
  const [phase, setPhase] = useState('setup') // setup | running | done
  const [files, setFiles] = useState([])
  const [selectedFileId, setSelectedFileId] = useState('')
  const [pastedText, setPastedText] = useState('')
  const [questionCount, setQuestionCount] = useState(8)
  const [duration, setDuration] = useState(20) // minutes
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState('')
  const [questions, setQuestions] = useState([])
  const [examTopic, setExamTopic] = useState('Exam Simulator')
  const [timeLeft, setTimeLeft] = useState(0)
  const [running, setRunning] = useState(false)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const startTimeRef = useRef(null)
  const submittedRef = useRef(false)

  useEffect(() => {
    uploadsAPI.list().then(({ files }) => setFiles((files || []).filter(f => f.hasText))).catch(() => {})
  }, [])

  const normalizeQuestions = (raw) => raw.map((q, i) => {
    const opts = q.options || []
    const isTF = opts.length === 2 && opts.every(o => /true|false/i.test(o))
    return { id: i + 1, q: q.question, type: isTF ? 'tf' : 'mcq', opts, ans: q.answer, explanation: q.explanation }
  })

  const startExam = async () => {
    setGenError('')
    if (!selectedFileId && !pastedText.trim()) {
      setGenError('Select a file or paste study material first')
      return
    }
    setGenerating(true)
    try {
      let res
      if (selectedFileId) {
        res = await quizAPI.generateFromFile(selectedFileId, questionCount, 'mixed')
        setExamTopic(res.fileName || 'Exam Simulator')
      } else {
        res = await quizAPI.generate(pastedText, questionCount, 'mixed')
        setExamTopic('Exam Simulator')
      }
      const normalized = normalizeQuestions(res.questions || [])
      if (!normalized.length) throw new Error('No questions were generated — try a longer file or text')
      setQuestions(normalized)
      setAnswers({})
      setResult(null)
      submittedRef.current = false
      setTimeLeft(duration * 60)
      setRunning(true)
      setPhase('running')
      startTimeRef.current = Date.now()
    } catch (err) {
      setGenError(err.message || 'Failed to generate exam questions')
    }
    setGenerating(false)
  }

  const handleSubmit = () => {
    if (submittedRef.current) return
    submittedRef.current = true
    setRunning(false)
    const total = questions.length
    const score = questions.reduce((s, q) => s + (answers[q.id] === q.ans ? 1 : 0), 0)
    const percentage = total ? Math.round((score / total) * 100) : 0
    const timeTaken = startTimeRef.current ? Math.round((Date.now() - startTimeRef.current) / 1000) : duration * 60 - timeLeft
    setResult({ score, total, percentage, timeTaken })
    setPhase('done')
    if (percentage > 0) addXP(percentage)
    quizAPI.saveResult(score, total, examTopic, timeTaken).catch(() => {})
  }

  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setTimeLeft(p => {
      if (p <= 1) { clearInterval(t); handleSubmit(); return 0 }
      return p - 1
    }), 1000)
    return () => clearInterval(t)
  }, [running])

  const fmt = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`
  const urgency = timeLeft < 300
  const typeLabel = { mcq: 'MCQ', tf: 'True / False' }
  const typeBadge = { mcq: 'badge-primary', tf: 'badge-cyan' }

  if (phase === 'setup') return (
    <div className="animate-fadeIn" style={{maxWidth:'560px',margin:'0 auto'}}>
      <PageHeader title="Exam Simulator" subtitle="AI-generated exam from your own material — real timer & scoring"/>
      <div className="card" style={{padding:'32px',overflow:'hidden',position:'relative'}}>
        <div style={{position:'absolute',top:0,right:0,width:'200px',height:'200px',borderRadius:'50%',background:'radial-gradient(circle,rgba(79,70,229,0.06),transparent)',transform:'translate(50%,-50%)'}}/>
        <div style={{width:'56px',height:'56px',borderRadius:'18px',background:'linear-gradient(135deg,var(--primary-ll),rgba(139,92,246,0.1))',border:'1px solid rgba(79,70,229,0.15)',display:'flex',alignItems:'center',justifyContent:'center',marginBottom:'20px'}}>
          <GraduationCap size={26} style={{color:'var(--primary)'}}/>
        </div>
        <h2 style={{fontFamily:"'Outfit',sans-serif",fontSize:'1.3rem',fontWeight:800,marginBottom:'6px'}}>Set Up Your Exam</h2>
        <p style={{fontSize:'13px',color:'var(--muted)',marginBottom:'22px'}}>Pick one of your uploaded files, or paste material below</p>

        {files.length > 0 && (
          <div style={{marginBottom:'14px'}}>
            <label style={{fontSize:'12.5px',fontWeight:600,color:'var(--ink2)',display:'block',marginBottom:'6px'}}>From an uploaded file</label>
            <select value={selectedFileId} onChange={e => { setSelectedFileId(e.target.value); if (e.target.value) setPastedText('') }}
              style={{width:'100%',padding:'11px 14px',borderRadius:'12px',border:'1px solid var(--border)',background:'var(--surface2)',fontSize:'13.5px'}}>
              <option value="">— No file selected —</option>
              {files.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </div>
        )}

        <div style={{marginBottom:'14px'}}>
          <label style={{fontSize:'12.5px',fontWeight:600,color:'var(--ink2)',display:'block',marginBottom:'6px'}}>Or paste material directly</label>
          <textarea style={{height:'90px',resize:'none'}} placeholder="Paste study material to generate exam questions from..."
            value={pastedText} onChange={e => { setPastedText(e.target.value); if (e.target.value) setSelectedFileId('') }}/>
        </div>

        <div style={{display:'flex',gap:'12px',marginBottom:'22px'}}>
          <div style={{flex:1}}>
            <label style={{fontSize:'12.5px',fontWeight:600,color:'var(--ink2)',display:'block',marginBottom:'6px'}}>Questions</label>
            <select value={questionCount} onChange={e => setQuestionCount(Number(e.target.value))}
              style={{width:'100%',padding:'11px 14px',borderRadius:'12px',border:'1px solid var(--border)',background:'var(--surface2)',fontSize:'13.5px'}}>
              {[5,8,10,15,20].map(n => <option key={n} value={n}>{n} questions</option>)}
            </select>
          </div>
          <div style={{flex:1}}>
            <label style={{fontSize:'12.5px',fontWeight:600,color:'var(--ink2)',display:'block',marginBottom:'6px'}}>Duration</label>
            <select value={duration} onChange={e => setDuration(Number(e.target.value))}
              style={{width:'100%',padding:'11px 14px',borderRadius:'12px',border:'1px solid var(--border)',background:'var(--surface2)',fontSize:'13.5px'}}>
              {[10,15,20,30,45].map(n => <option key={n} value={n}>{n} min</option>)}
            </select>
          </div>
        </div>

        {genError && (
          <div style={{padding:'10px 14px',borderRadius:'10px',background:'rgba(239,68,68,0.06)',border:'1px solid rgba(239,68,68,0.15)',marginBottom:'16px'}}>
            <p style={{fontSize:'12.5px',color:'var(--red)'}}>{genError}</p>
          </div>
        )}

        <button className="btn-primary" style={{width:'100%',padding:'14px',fontSize:'15px',justifyContent:'center'}} onClick={startExam} disabled={generating}>
          {generating ? 'Generating questions...' : <>Begin Exam <ArrowRight size={16}/></>}
        </button>
      </div>
    </div>
  )

  if (phase === 'done' && result) {
    const { score, total, percentage } = result
    const emoji = percentage >= 80 ? '🏆' : percentage >= 60 ? '⭐' : '📚'
    return (
      <div className="animate-fadeIn" style={{maxWidth:'560px',margin:'0 auto'}}>
        <div className="card" style={{textAlign:'center',padding:'48px 32px'}}>
          <div style={{fontSize:'52px',marginBottom:'16px'}}>{emoji}</div>
          <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:'3rem',fontWeight:800,marginBottom:'6px',letterSpacing:'-0.04em',color:percentage>=80?'var(--green)':percentage>=60?'var(--amber)':'var(--ink)'}}>{percentage}%</h1>
          <p style={{fontSize:'15px',color:'var(--muted)',marginBottom:'20px'}}>{score}/{total} correct · +{percentage} XP earned</p>
          <div style={{width:'180px',margin:'0 auto 28px'}} className="progress-bar"><div className="progress-fill" style={{width:`${percentage}%`}}/></div>
          <div style={{marginBottom:'24px',display:'flex',flexDirection:'column',gap:'8px',textAlign:'left',maxWidth:'420px',margin:'0 auto 24px'}}>
            {questions.map((q, i) => {
              const correct = answers[q.id] === q.ans
              return (
                <div key={q.id} style={{display:'flex',alignItems:'flex-start',gap:'10px',padding:'11px 14px',borderRadius:'12px',
                  background:correct?'rgba(34,197,94,0.05)':'rgba(239,68,68,0.05)',
                  border:'1px solid',borderColor:correct?'rgba(34,197,94,0.15)':'rgba(239,68,68,0.15)'}}>
                  {correct
                    ? <Check size={14} style={{color:'var(--green)',marginTop:'3px',flexShrink:0}}/>
                    : <X size={14} style={{color:'var(--red)',marginTop:'3px',flexShrink:0}}/>}
                  <span style={{fontSize:'13px',color:'var(--ink3)'}}>{q.q}</span>
                </div>
              )
            })}
          </div>
          <button className="btn-primary" style={{padding:'12px 28px'}} onClick={() => { setPhase('setup'); setGenError('') }}>
            <RotateCcw size={15}/> New Exam
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="animate-fadeIn" style={{maxWidth:'620px',margin:'0 auto'}}>
      {/* Sticky exam bar */}
      <div className="card" style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'14px 20px',marginBottom:'18px',position:'sticky',top:0,zIndex:10,
        border:`1px solid ${urgency?'rgba(239,68,68,0.3)':'var(--border)'}`,
        background:urgency?'rgba(254,242,242,0.95)':'rgba(255,255,255,0.95)',
        backdropFilter:'blur(12px)'}}>
        <span style={{fontWeight:700,fontSize:'14px',color:'var(--ink)',fontFamily:"'Outfit',sans-serif"}}>{examTopic}</span>
        <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'19px',fontWeight:600,color:urgency?'var(--red)':'var(--primary)',display:'flex',alignItems:'center',gap:'7px'}}>
          <Clock size={16}/> {fmt(timeLeft)}
        </div>
        <button className="btn-primary" style={{fontSize:'12.5px',padding:'8px 16px'}} onClick={handleSubmit}>Submit Exam</button>
      </div>

      <div style={{display:'flex',flexDirection:'column',gap:'14px'}}>
        {questions.map((q, i) => (
          <div key={q.id} className="card" style={{padding:'22px'}}>
            <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'16px'}}>
              <div className="avatar" style={{width:'28px',height:'28px',fontSize:'12px',borderRadius:'8px',background:'linear-gradient(135deg,var(--primary),var(--accent))'}}>{i+1}</div>
              <span className={`badge ${typeBadge[q.type]||'badge-primary'}`}>{typeLabel[q.type]||'Question'}</span>
            </div>
            <p style={{fontWeight:600,fontSize:'15px',marginBottom:'16px',color:'var(--ink)',lineHeight:'1.5',fontFamily:"'Outfit',sans-serif"}}>{q.q}</p>
            <div style={{display:'flex',flexDirection:'column',gap:'9px'}}>
              {q.opts.map((o, oi) => (
                <button key={oi} onClick={() => setAnswers(p => ({ ...p, [q.id]: oi }))}
                  className={answers[q.id] === oi ? 'quiz-option selected-neutral' : 'quiz-option'}>
                  <span style={{fontWeight:700,marginRight:'10px',fontSize:'11.5px',opacity:0.5}}>{String.fromCharCode(65+oi)}.</span>{o}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <button className="btn-primary" style={{width:'100%',padding:'16px',fontSize:'15px',marginTop:'18px',justifyContent:'center',borderRadius:'16px'}} onClick={handleSubmit}>
        Submit Exam
      </button>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   LEADERBOARD PAGE
═══════════════════════════════════════════════════════ */
function LeaderboardPage({ user }) {
  const [board, setBoard] = useState([
    {rank:1,name:'Sara Ahmed',xp:4250,level:42,badge:'🏆'},
    {rank:2,name:'Omar Khaled',xp:3800,level:38,badge:'🥈'},
    {rank:3,name:'Nour Hassan',xp:3200,level:32,badge:'🥉'},
    {rank:4,name:user?.name||'You',xp:user?.xp||0,level:user?.level||0,badge:'',isMe:true},
  ])

  useEffect(() => {
    authAPI.leaderboard().then(({ leaderboard }) => {
      if (!leaderboard?.length) return
      const medals = ['🏆','🥈','🥉']
      const withMeta = leaderboard.map((u, i) => ({
        rank: i+1, name: u.name, xp: u.xp, level: u.level,
        badge: medals[i] || '', isMe: u.id === user?.id
      }))
      setBoard(withMeta)
    }).catch(() => {})
  }, [])

  const podiumColors = {1:'var(--amber)',2:'#94A3B8',3:'#CD7F32'}

  return (
    <div className="animate-fadeIn">
      <PageHeader title="Leaderboard" subtitle="Top learners this week — where do you rank?"/>

      {/* Podium */}
      <div className="stagger" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'12px',marginBottom:'24px'}}>
        {board.slice(0,3).map(({rank,name,xp,badge,level}) => (
          <div key={rank} className="card card-hover" style={{padding:'20px 14px',textAlign:'center',
            borderColor:rank===1?'rgba(245,158,11,0.25)':'var(--border)',
            background:rank===1?'linear-gradient(135deg,rgba(245,158,11,0.06),rgba(251,191,36,0.03))':'var(--surface)'}}>
            <div style={{fontSize:'26px',marginBottom:'10px'}}>{badge}</div>
            <div className="avatar" style={{width:'44px',height:'44px',fontSize:'16px',margin:'0 auto 10px'}}>{name[0]}</div>
            <p style={{fontWeight:700,fontSize:'14px',color:'var(--ink)',fontFamily:"'Outfit',sans-serif"}}>{name.split(' ')[0]}</p>
            <p style={{fontSize:'12px',color:'var(--muted)',marginTop:'3px'}}>Level {level}</p>
            <p style={{fontWeight:800,fontSize:'14.5px',marginTop:'8px',fontFamily:"'Outfit',sans-serif",color:podiumColors[rank]||'var(--primary)'}}>{xp.toLocaleString()} XP</p>
          </div>
        ))}
      </div>

      <div className="card" style={{padding:0,overflow:'hidden'}}>
        {board.map(({rank,name,xp,level,isMe}) => (
          <div key={rank} className={`lb-row ${isMe?'me':''}`}>
            <span style={{width:'28px',textAlign:'center',fontWeight:800,fontSize:'15px',fontFamily:"'Outfit',sans-serif",
              color:rank<=3?podiumColors[rank]||'var(--amber)':'var(--muted)',flexShrink:0}}>{rank}</span>
            <div className="avatar" style={{width:'40px',height:'40px',fontSize:'14px'}}>{name[0]}</div>
            <div style={{flex:1,minWidth:0}}>
              <p style={{fontWeight:600,fontSize:'14px',color:'var(--ink)',display:'flex',alignItems:'center',gap:'8px',fontFamily:"'Outfit',sans-serif"}}>
                {name} {isMe && <span className="badge badge-primary">You</span>}
              </p>
              <p style={{fontSize:'12px',color:'var(--muted)'}}>Level {level}</p>
            </div>
            <p style={{fontWeight:800,fontSize:'15px',color:'var(--primary)',flexShrink:0,fontFamily:"'Outfit',sans-serif"}}>{xp.toLocaleString()} XP</p>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   AI MENTOR PAGE
═══════════════════════════════════════════════════════ */
function MentorPage({ user, addXP }) {
  const [analysis, setAnalysis] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef()
  useEffect(()=>bottomRef.current?.scrollIntoView({behavior:'smooth'}),[messages])

  useEffect(() => {
    mentorAPI.analysis().then(data => {
      setAnalysis(data)
      setMessages([{ role:'mentor', text:`👋 Hi ${user?.name?.split(' ')[0]||'Student'}! I've analyzed your learning data.\n\n${data.advice}\n\n💡 **Next Goal**: ${data.nextGoal}` }])
    }).catch(() => {
      setMessages([{ role:'mentor', text:`👋 Hi ${user?.name?.split(' ')[0]||'Student'}! I'm your AI Mentor. Start uploading files, taking quizzes, and chatting to get personalized insights!` }])
    })
  }, [])

  const send = async () => {
    if (!input.trim()||loading) return
    const q = input.trim(); setInput('')
    setMessages(p=>[...p,{role:'user',text:q}])
    setLoading(true)
    try {
      const { reply } = await chatAPI.send(q, messages.slice(-4))
      setMessages(p=>[...p,{role:'mentor',text:reply}]); addXP(5)
    } catch {
      setMessages(p=>[...p,{role:'mentor',text:'Unable to connect. Check the backend is running.'}])
    }
    setLoading(false)
  }

  return (
    <div className="animate-fadeIn">
      <PageHeader title="AI Mentor" subtitle="Your personal learning coach powered by advanced AI"/>

      {/* Insights */}
      {analysis?.badges?.length > 0 && (
        <div className="stagger" style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:'12px',marginBottom:'20px'}}>
          {analysis.badges.map(({icon,name,emoji},i) => (
            <div key={i} className="card" style={{padding:'16px',display:'flex',alignItems:'flex-start',gap:'12px'}}>
              <span style={{fontSize:'18px',flexShrink:0}}>{emoji}</span>
              <p style={{fontSize:'13px',color:'var(--ink3)',lineHeight:'1.55'}}>{name}</p>
            </div>
          ))}
        </div>
      )}

      {/* Chat */}
      <div className="card" style={{padding:0}}>
        <div style={{padding:'16px 20px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',gap:'12px'}}>
          <div style={{width:'38px',height:'38px',borderRadius:'12px',background:'linear-gradient(135deg,var(--amber),#FB923C)',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 3px 10px rgba(245,158,11,0.25)'}}>
            <Sparkles size={17} style={{color:'#fff'}}/>
          </div>
          <div>
            <p style={{fontWeight:700,fontSize:'14px',color:'var(--ink)',fontFamily:"'Outfit',sans-serif"}}>AI Mentor</p>
            <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
              <div style={{width:'7px',height:'7px',borderRadius:'50%',background:'var(--green)'}} className="animate-pulse"/>
              <p style={{fontSize:'12px',color:'var(--green)',fontWeight:600}}>Online — Personalized guidance</p>
            </div>
          </div>
        </div>

        <div style={{maxHeight:'320px',overflowY:'auto',padding:'20px',display:'flex',flexDirection:'column',gap:'14px'}} className="chat-scroll">
          {messages.map((m,i) => (
            <div key={i} style={{display:'flex',justifyContent:m.role==='user'?'flex-end':'flex-start',gap:'10px'}} className="animate-fadeIn">
              {m.role==='mentor' && (
                <div style={{width:'32px',height:'32px',borderRadius:'10px',background:'linear-gradient(135deg,var(--amber),#FB923C)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,marginTop:'2px',fontSize:'13px',color:'#fff',fontWeight:700}}>M</div>
              )}
              <div style={{maxWidth:'80%',padding:'12px 16px',borderRadius:m.role==='user'?'16px 16px 4px 16px':'16px 16px 16px 4px',fontSize:'13.5px',lineHeight:'1.65',
                background:m.role==='user'?'linear-gradient(135deg,var(--primary),#6366F1)':'var(--surface2)',
                color:m.role==='user'?'#fff':'var(--ink)',
                border:m.role==='user'?'none':'1px solid var(--border)'}}>
                {m.role==='mentor' ? fmtMsg(m.text) : m.text}
              </div>
              {m.role==='user' && (
                <div className="avatar" style={{width:'32px',height:'32px',fontSize:'12px',flexShrink:0,marginTop:'2px'}}>U</div>
              )}
            </div>
          ))}
          {loading && (
            <div style={{display:'flex',gap:'10px'}}>
              <div style={{width:'32px',height:'32px',borderRadius:'10px',background:'linear-gradient(135deg,var(--amber),#FB923C)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,fontSize:'13px',color:'#fff',fontWeight:700}}>M</div>
              <div style={{padding:'12px 16px',borderRadius:'16px 16px 16px 4px',background:'var(--surface2)',border:'1px solid var(--border)'}}>
                <div className="typing-dots"><span/><span/><span/></div>
              </div>
            </div>
          )}
          <div ref={bottomRef}/>
        </div>

        <div style={{padding:'16px 20px',borderTop:'1px solid var(--border)',display:'flex',gap:'10px'}}>
          <input placeholder="Ask your mentor..." value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} style={{flex:1}}/>
          <button className="btn-primary" style={{padding:'11px 16px',flexShrink:0,borderRadius:'12px'}} onClick={send}>
            <Send size={16}/>
          </button>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   MAIN APP
═══════════════════════════════════════════════════════ */
export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('aqUser')) } catch { return null }
  })
  const loc = useLocation()
  const isAuth = loc.pathname === '/login'

  const addXP = async (amount) => {
    if (!user) return
    try {
      const { user: updated } = await authAPI.addXP(amount)
      const withLevel = { ...updated, level: Math.floor((updated.xp || 0) / 100) }
      setUser(withLevel)
      localStorage.setItem('aqUser', JSON.stringify(withLevel))
    } catch {
      const updated = { ...user, xp: (user.xp || 0) + amount, level: Math.floor(((user.xp||0)+amount)/100) }
      setUser(updated)
      localStorage.setItem('aqUser', JSON.stringify(updated))
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('aqUser')
    localStorage.removeItem('aqToken')
  }

  if (isAuth) return (
    <div style={{position:'relative',zIndex:1}}>
      <Routes><Route path="/login" element={<AuthPage setUser={setUser}/>}/></Routes>
    </div>
  )

  const currentNav = allNavItems.find(n=>n.path===loc.pathname)

  return (
    <div style={{display:'flex',minHeight:'100vh',position:'relative'}}>
      <DecoShapes/>
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} user={user} logout={logout}/>

      <div style={{flex:1,display:'flex',flexDirection:'column',minHeight:'100vh',position:'relative',zIndex:1}}>
        <style>{`@media(min-width:768px){.main-layout{margin-left:240px}}`}</style>
        <div className="main-layout" style={{display:'flex',flexDirection:'column',minHeight:'100vh'}}>

          {/* HEADER */}
          <header style={{
            position:'sticky',top:0,zIndex:10,
            background:'rgba(248,250,252,0.88)',
            backdropFilter:'blur(20px) saturate(180%)',
            WebkitBackdropFilter:'blur(20px) saturate(180%)',
            borderBottom:'1px solid var(--border)',
            padding:'12px 24px',
            display:'flex',alignItems:'center',justifyContent:'space-between',gap:'16px'
          }}>
            <div style={{display:'flex',alignItems:'center',gap:'14px'}}>
              <button className="md:hidden" style={{color:'var(--ink3)',background:'none',border:'none',cursor:'pointer',padding:'7px',display:'flex',borderRadius:'10px',transition:'all 0.15s'}}
                onClick={()=>setSidebarOpen(true)}>
                <Menu size={20}/>
              </button>
              {currentNav && (
                <div>
                  <p style={{fontSize:'14px',fontWeight:700,color:'var(--ink)',fontFamily:"'Outfit',sans-serif"}}>{currentNav.label}</p>
                </div>
              )}
            </div>

            <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
              {user ? (
                <>
                  <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
                    <span className="badge badge-amber" style={{fontSize:'11px'}}>Lvl {user.level}</span>
                    <span style={{fontSize:'13px',color:'var(--muted)',fontWeight:600}}>{user.xp} XP</span>
                  </div>
                  <div className="avatar" style={{width:'34px',height:'34px',fontSize:'13px',cursor:'pointer'}}>
                    {user.name?.[0]?.toUpperCase()}
                  </div>
                </>
              ) : (
                <Link to="/login" className="btn-primary" style={{fontSize:'13px',padding:'8px 18px',textDecoration:'none',borderRadius:'10px'}}>
                  <LogIn size={13}/> Sign In
                </Link>
              )}
            </div>
          </header>

          {/* MAIN CONTENT */}
          <main style={{flex:1,padding:'28px 24px',maxWidth:'900px',margin:'0 auto',width:'100%'}}>
            <Routes>
              <Route path="/" element={<HomePage user={user}/>}/>
              <Route path="/login" element={<AuthPage setUser={setUser}/>}/>
              <Route path="/upload" element={<UploadPage addXP={addXP}/>}/>
              <Route path="/chat" element={<ChatPage addXP={addXP}/>}/>
              <Route path="/summary" element={<SummaryPage addXP={addXP}/>}/>
              <Route path="/flashcards" element={<FlashcardsPage addXP={addXP}/>}/>
              <Route path="/quiz" element={<QuizPage addXP={addXP}/>}/>
              <Route path="/analytics" element={<AnalyticsPage/>}/>
              <Route path="/gamification" element={<GamificationPage user={user}/>}/>
              <Route path="/voice" element={<VoicePage addXP={addXP}/>}/>
              <Route path="/ocr" element={<OCRPage addXP={addXP}/>}/>
              <Route path="/whiteboard" element={<WhiteboardPage/>}/>
              <Route path="/groups" element={<GroupsPage user={user}/>}/>
              <Route path="/planner" element={<PlannerPage addXP={addXP}/>}/>
              <Route path="/exam" element={<ExamPage addXP={addXP}/>}/>
              <Route path="/leaderboard" element={<LeaderboardPage user={user}/>}/>
              <Route path="/mentor" element={<MentorPage user={user} addXP={addXP}/>}/>
            </Routes>
          </main>
        </div>
      </div>
    </div>
  )
}
