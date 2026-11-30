import { Activity, BookOpen, Box, FolderCode, Server, ShieldCheck, TerminalSquare } from 'lucide-react'

const icons = [TerminalSquare, Server, Activity, ShieldCheck, Box]
export const moduleIcon = (index: number) => icons[index] ?? FolderCode
export const CourseIcon = BookOpen
