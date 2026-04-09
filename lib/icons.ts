/**
 * Centralised icon mapping for Marking.ai V3.
 *
 * All icons are sourced from lucide-react. This file provides a single
 * point of control so we can swap to the Untitled UI icon set later
 * without touching every component.
 */

import {
  Home,
  FileText,
  Plus,
  Upload,
  CloudUpload,
  CheckCircle,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  MoreHorizontal,
  MoreVertical,
  Settings,
  LogOut,
  User,
  Search,
  Filter,
  Download,
  Share2,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Clock,
  Loader2,
  Sparkles,
  MessageSquare,
  BarChart3,
  CreditCard,
  BookOpen,
  GraduationCap,
  Users,
  FolderOpen,
  Paperclip,
  RefreshCw,
  ArrowUpDown,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Copy,
  Check,
  Minus,
  Info,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  FileUp,
  FilePlus,
  type LucideIcon,
} from "lucide-react";

export const Icons = {
  // Navigation
  home: Home,
  submissions: FileText,
  settings: Settings,
  logout: LogOut,
  panelClose: PanelLeftClose,
  panelOpen: PanelLeftOpen,

  // Actions
  create: Plus,
  plus: Plus,
  upload: Upload,
  cloudUpload: CloudUpload,
  fileUpload: FileUp,
  filePlus: FilePlus,
  edit: Edit,
  delete: Trash2,
  download: Download,
  share: Share2,
  search: Search,
  filter: Filter,
  refresh: RefreshCw,
  sort: ArrowUpDown,
  more: MoreHorizontal,
  moreVertical: MoreVertical,
  view: Eye,
  hide: EyeOff,
  copy: Copy,
  externalLink: ExternalLink,
  close: X,

  // Status
  success: CheckCircle,
  check: Check,
  checkCircle: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
  info: Info,
  help: HelpCircle,
  loading: Loader2,
  clock: Clock,
  minus: Minus,

  // AI / Product
  ai: Sparkles,
  assistant: MessageSquare,
  marking: BookOpen,
  student: GraduationCap,
  class: Users,
  assessment: FolderOpen,
  attachment: Paperclip,
  insights: BarChart3,
  billing: CreditCard,

  // Directional
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  chevronDown: ChevronDown,
  chevronUp: ChevronUp,
  chevronsUpDown: ChevronsUpDown,
  arrowLeft: ArrowLeft,
  arrowRight: ArrowRight,

  // User
  user: User,
} as const;

export type IconName = keyof typeof Icons;
export type { LucideIcon };
