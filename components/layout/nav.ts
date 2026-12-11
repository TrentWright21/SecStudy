import {
  LayoutDashboard, PlayCircle, Map, BookOpen, ListChecks, FlaskConical, Puzzle, Layers, HelpCircle,
  ClipboardCheck, Bot, Target, NotebookPen, BookA, Library, BarChart3, Gauge, Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem { href: string; label: string; icon: LucideIcon; group: "Study" | "Practice" | "Insights" | "Library" | "App" }

export const NAV: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, group: "Study" },
  { href: "/today", label: "Today's Session", icon: PlayCircle, group: "Study" },
  { href: "/roadmap", label: "60-Day Roadmap", icon: Map, group: "Study" },
  { href: "/modules", label: "Learning Modules", icon: BookOpen, group: "Study" },
  { href: "/objectives", label: "Exam Objectives", icon: ListChecks, group: "Study" },
  { href: "/labs", label: "Interactive Labs", icon: FlaskConical, group: "Practice" },
  { href: "/pbq", label: "Performance-Based Qs", icon: Puzzle, group: "Practice" },
  { href: "/flashcards", label: "Flashcards", icon: Layers, group: "Practice" },
  { href: "/questions", label: "Question Bank", icon: HelpCircle, group: "Practice" },
  { href: "/exams", label: "Practice Exams", icon: ClipboardCheck, group: "Practice" },
  { href: "/tutor", label: "AI Tutor", icon: Bot, group: "Practice" },
  { href: "/weak-areas", label: "Weak Areas", icon: Target, group: "Insights" },
  { href: "/analytics", label: "Analytics", icon: BarChart3, group: "Insights" },
  { href: "/readiness", label: "Exam Readiness", icon: Gauge, group: "Insights" },
  { href: "/notes", label: "Notes", icon: NotebookPen, group: "Library" },
  { href: "/acronyms", label: "Acronym Dictionary", icon: BookA, group: "Library" },
  { href: "/reference", label: "Reference Library", icon: Library, group: "Library" },
  { href: "/settings", label: "Settings", icon: Settings, group: "App" },
];
