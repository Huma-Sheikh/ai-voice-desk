import React from 'react';
import { useLanguage } from './LanguageContext';
import { Globe } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-2">
      <Globe className="w-4 h-4 text-slate-500" />
      <Select value={language} onValueChange={setLanguage}>
        <SelectTrigger className="w-20 h-9 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="fr">🇫🇷 FR</SelectItem>
          <SelectItem value="en">🇬🇧 EN</SelectItem>
          <SelectItem value="de">🇩🇪 DE</SelectItem>
          <SelectItem value="ar">🇸🇦 AR</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}