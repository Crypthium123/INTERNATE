import {
  Sigma, FlaskConical, Leaf, CodeXml, Cog, Feather, Lightbulb, Globe, TrendingUp, Languages, Palette, Dumbbell, Folder, House, BookOpen, Users, Bell, User, LogOut, Search, Plus, X, Check, Sun, Moon, Menu,
  Calculator, Ruler, Layers, ListChecks, Timer, ListTree, PenLine, ScanText, ChartColumn, Quote, ShieldCheck, Trash2, Pencil, Share2, Link, Download, Upload, FileText, MessageCircle, SendHorizontal, Copy, Flag, Lock, Eye, EyeOff,
  Play, Pause, RotateCcw, Undo2, Redo2, Flame, Star, KeyRound, ArrowLeft, ArrowRight, ArrowUp, ArrowDown, ArrowLeftRight, Maximize2, Minimize2, CircleHelp, Mail, Printer, IndentIncrease, IndentDecrease, Eraser, Square, Circle, Minus,
  MoveUpRight, Type, Crown, TriangleAlert, Info, Grid3x3, Shuffle, RefreshCw, ChevronDown, Inbox, WifiOff, UserMinus, SkipForward, Coffee, ExternalLink, Image, Delete, Hand, Highlighter, CalendarDays, Compass, LibraryBig, LayoutGrid, Camera, GraduationCap, Volume2, Sparkles,
  Atom, Zap, Dna, Microscope, Map as Carte, Mic, Music, Activity, Binary, Database, Terminal, Scale, Percent, Waves, Heart, ChartPie, Dices, History, Headphones, Rocket, Network, Droplets, Trophy, SpellCheck, Orbit, Paintbrush, Radiation, ListOrdered,
} from 'lucide';

const NODES = {
  sigma: Sigma, flask: FlaskConical, leaf: Leaf, code: CodeXml, cog: Cog, feather: Feather, bulb: Lightbulb, globe: Globe, trend: TrendingUp, languages: Languages, palette: Palette, dumbbell: Dumbbell, folder: Folder, home: House, book: BookOpen,
  users: Users, bell: Bell, user: User, logout: LogOut, search: Search, plus: Plus, x: X, check: Check, sun: Sun, moon: Moon, menu: Menu, calc: Calculator, ruler: Ruler, layers: Layers, list: ListChecks, timer: Timer, outline: ListTree, pen: PenLine,
  scan: ScanText, chart: ChartColumn, quote: Quote, shield: ShieldCheck, trash: Trash2, edit: Pencil, share: Share2, link: Link, download: Download, upload: Upload, file: FileText, msg: MessageCircle, send: SendHorizontal, copy: Copy, flag: Flag, lock: Lock,
  eye: Eye, eyeoff: EyeOff, play: Play, pause: Pause, reset: RotateCcw, undo: Undo2, redo: Redo2, flame: Flame, star: Star, key: KeyRound, left: ArrowLeft, right: ArrowRight, up: ArrowUp, down: ArrowDown, swap: ArrowLeftRight, max: Maximize2, min: Minimize2,
  help: CircleHelp, mail: Mail, print: Printer, indent: IndentIncrease, outdent: IndentDecrease, eraser: Eraser, square: Square, circle: Circle, minus: Minus, arrow: MoveUpRight, type: Type, crown: Crown, warn: TriangleAlert, info: Info, grid: Grid3x3,
  shuffle: Shuffle, refresh: RefreshCw, chevron: ChevronDown, inbox: Inbox, off: WifiOff, kick: UserMinus, skip: SkipForward, coffee: Coffee, ext: ExternalLink, image: Image, back: Delete, hand: Hand, hl: Highlighter, agenda: CalendarDays, sites: Compass, biblio: LibraryBig, tuiles: LayoutGrid, camera: Camera, diplome: GraduationCap, son: Volume2, journee: Sparkles,
  atom: Atom, zap: Zap, dna: Dna, microscope: Microscope, map: Carte, mic: Mic, music: Music, activity: Activity, binary: Binary, db: Database, terminal: Terminal, scale: Scale, percent: Percent, waves: Waves, heart: Heart, pie: ChartPie, dices: Dices, history: History, headphones: Headphones, rocket: Rocket, network: Network, droplets: Droplets, trophy: Trophy, spell: SpellCheck, orbit: Orbit, brush: Paintbrush, radiation: Radiation, steps: ListOrdered,
};
const NS = 'http://www.w3.org/2000/svg';

/** Icône SVG décorative : icon('home'). */
export function icon(name) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'i');
  svg.setAttribute('aria-hidden', 'true');
  for (const [tag, attrs] of NODES[name] || NODES.info) {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) if (k !== 'key') el.setAttribute(k, v);
    svg.append(el);
  }
  return svg;
}

/** Le logo : un « i » à l'encre, son point au surligneur. */
export function logo() {
  const t = document.createElement('template');
  t.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="18" fill="#ffd43b"/><path d="M23 28h15v19h6v8H21v-8h7V36h-5z" fill="#141417"/><circle cx="33" cy="16" r="8" fill="#141417"/></svg>';
  return t.content.firstChild;
}
