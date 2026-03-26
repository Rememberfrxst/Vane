import React from 'react';
import { Feather, FontAwesome5 } from '@expo/vector-icons';

type IconProps = {
  size?: number;
  color?: string;
  fill?: string;
};

// Return a functional component that internally calls React.createElement
const createFeatherIcon = (name: string) => {
  const IconComponent: React.FC<IconProps> = ({ size = 20, color = '#888' }) => {
    return React.createElement(Feather as any, { name, size, color });
  };
  IconComponent.displayName = `FeatherIcon_${name}`;
  return IconComponent;
};

const createFA5Icon = (name: string) => {
  const IconComponent: React.FC<IconProps> = ({ size = 20, color = '#888' }) => {
    return React.createElement(FontAwesome5 as any, { name, size, color });
  };
  IconComponent.displayName = `FA5Icon_${name}`;
  return IconComponent;
};

// Navigation & Layout
export const Menu = createFeatherIcon('menu');
export const Home = createFeatherIcon('home');
export const Compass = createFeatherIcon('compass');
export const Clock = createFeatherIcon('clock');
export const Plus = createFeatherIcon('plus');
export const X = createFeatherIcon('x');
export const Settings = createFeatherIcon('settings');
export const ArrowLeft = createFeatherIcon('arrow-left');
export const ArrowRight = createFeatherIcon('arrow-right');
export const ArrowUp = createFeatherIcon('arrow-up');
export const ChevronDown = createFeatherIcon('chevron-down');
export const ChevronRight = createFeatherIcon('chevron-right');
export const ChevronUp = createFeatherIcon('chevron-up');

// Chat Actions
export const MoreHorizontal = createFeatherIcon('more-horizontal');
export const MoreVertical = createFeatherIcon('more-vertical');
export const MessageSquare = createFeatherIcon('message-square');
export const Trash2 = createFeatherIcon('trash-2');
export const FileDown = createFeatherIcon('download');
export const FileText = createFeatherIcon('file-text');
export const Copy = createFeatherIcon('copy');
export const Check = createFeatherIcon('check');
export const RefreshCw = createFeatherIcon('refresh-cw');
export const Share2 = createFeatherIcon('share-2');
export const ExternalLink = createFeatherIcon('external-link');
export const Bookmark = createFeatherIcon('bookmark');
export const PenLine = createFeatherIcon('edit-2');

// Input Actions
export const Mic = createFeatherIcon('mic');
export const Square = createFeatherIcon('square');
export const Paperclip = createFeatherIcon('paperclip');
export const Plug = createFeatherIcon('link-2');
export const Telescope = createFeatherIcon('zoom-in');
export const Globe = createFeatherIcon('globe');
export const GraduationCap = createFeatherIcon('book-open');
export const Network = createFeatherIcon('users');
export const Camera = createFeatherIcon('camera');
export const ImageIcon = createFeatherIcon('image');
export const Lock = createFeatherIcon('lock');
export const AppWindow = createFeatherIcon('monitor');

// AI / Research
export const Brain = createFA5Icon('brain');
export const Search = createFeatherIcon('search');
export const BookOpen = createFeatherIcon('book-open');
export const Upload = createFeatherIcon('upload');
export const CheckCircle2 = createFeatherIcon('check-circle');
export const Layers3 = createFeatherIcon('layers');
export const CornerDownRight = createFeatherIcon('corner-down-right');

// Misc
export const Volume2 = createFeatherIcon('volume-2');
export const Cpu = createFeatherIcon('cpu');
export const Moon = createFeatherIcon('moon');
export const Sun = createFeatherIcon('sun');
export const Shield = createFeatherIcon('shield');
export const Info = createFeatherIcon('info');
export const Server = createFeatherIcon('server');
export const AlertCircle = createFeatherIcon('alert-circle');
export const Zap = createFeatherIcon('zap');
