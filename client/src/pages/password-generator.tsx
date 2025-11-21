import { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { 
  Copy, 
  Check, 
  RefreshCw, 
  Settings as SettingsIcon,
  ChevronDown,
  ChevronUp,
  Trash2
} from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface CharacterSets {
  lowercase: boolean;
  uppercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

interface PasswordSettings {
  length: number;
  characterSets: CharacterSets;
  language: 'en' | 'ru';
  excludeSimilar: boolean;
  customExclude: string;
  maxLength: number;
  historyEnabled: boolean;
  historyDepth: number;
}

interface PasswordHistoryItem {
  password: string;
  strength: number;
  timestamp: number;
}

const DEFAULT_SETTINGS: PasswordSettings = {
  length: 16,
  characterSets: {
    lowercase: true,
    uppercase: true,
    numbers: true,
    symbols: true,
  },
  language: 'en',
  excludeSimilar: false,
  customExclude: '',
  maxLength: 64,
  historyEnabled: true,
  historyDepth: 10,
};

export default function PasswordGenerator() {
  const [password, setPassword] = useState('');
  const [settings, setSettings] = useState<PasswordSettings>(DEFAULT_SETTINGS);
  const [history, setHistory] = useState<PasswordHistoryItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(true);

  // Load settings and history from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('passwordSettings');
    const savedHistory = localStorage.getItem('passwordHistory');
    
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (e) {
        console.error('Failed to parse settings', e);
      }
    }
    
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('passwordSettings', JSON.stringify(settings));
  }, [settings]);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('passwordHistory', JSON.stringify(history));
  }, [history]);

  const calculateStrength = useCallback((pwd: string): number => {
    if (!pwd) return 0;
    
    // Calculate entropy-based strength
    let charsetSize = 0;
    if (/[a-z]/.test(pwd)) charsetSize += 26;
    if (/[A-Z]/.test(pwd)) charsetSize += 26;
    if (/[0-9]/.test(pwd)) charsetSize += 10;
    if (/[^a-zA-Z0-9]/.test(pwd)) charsetSize += 32;
    
    // Entropy = log2(charsetSize^length)
    const entropy = pwd.length * Math.log2(charsetSize || 1);
    
    // Normalize to 0-100 scale (128 bits = excellent)
    const strength = Math.min(100, (entropy / 128) * 100);
    
    return Math.round(strength);
  }, []);

  const generatePassword = useCallback(() => {
    const {
      length,
      characterSets,
      language,
      excludeSimilar,
      customExclude,
    } = settings;

    // Character sets
    const lowerEn = 'abcdefghijklmnopqrstuvwxyz';
    const upperEn = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowerRu = 'абвгдежзийклмнопрстуфхцчшщъыьэюя';
    const upperRu = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    
    const similarChars = 'il1Lo0O';

    let charset = '';
    
    if (characterSets.lowercase) {
      charset += language === 'en' ? lowerEn : lowerRu;
    }
    if (characterSets.uppercase) {
      charset += language === 'en' ? upperEn : upperRu;
    }
    if (characterSets.numbers) {
      charset += numbers;
    }
    if (characterSets.symbols) {
      charset += symbols;
    }

    // Exclude similar characters
    if (excludeSimilar) {
      charset = charset.split('').filter(c => !similarChars.includes(c)).join('');
    }

    // Exclude custom characters
    if (customExclude) {
      const excludeSet = new Set(customExclude.split(''));
      charset = charset.split('').filter(c => !excludeSet.has(c)).join('');
    }

    if (!charset) {
      return 'Нет доступных символов!';
    }

    // Generate password using crypto.getRandomValues for better randomness
    const array = new Uint32Array(length);
    crypto.getRandomValues(array);
    
    let result = '';
    for (let i = 0; i < length; i++) {
      result += charset[array[i] % charset.length];
    }

    return result;
  }, [settings]);

  const handleGenerate = useCallback(() => {
    const newPassword = generatePassword();
    setPassword(newPassword);
    
    // Add to history
    if (settings.historyEnabled && newPassword !== 'Нет доступных символов!') {
      const strength = calculateStrength(newPassword);
      const newHistoryItem: PasswordHistoryItem = {
        password: newPassword,
        strength,
        timestamp: Date.now(),
      };
      
      setHistory(prev => {
        const updated = [newHistoryItem, ...prev];
        return updated.slice(0, settings.historyDepth);
      });
    }
  }, [generatePassword, settings.historyEnabled, settings.historyDepth, calculateStrength]);

  // Generate initial password on mount
  useEffect(() => {
    if (!password) {
      handleGenerate();
    }
  }, []);

  const handleCopy = useCallback(async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }, []);

  const strength = calculateStrength(password);

  // Gradient color based on strength
  const getStrengthColor = (s: number) => {
    if (s < 33) return '#ef4444'; // red
    if (s < 66) return '#eab308'; // yellow
    return '#22c55e'; // green
  };

  const getStrengthGradient = (s: number) => {
    const percentage = s;
    const color = getStrengthColor(s);
    return `linear-gradient(to right, ${color} ${percentage}%, hsl(var(--muted)) ${percentage}%)`;
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-2xl space-y-6">
        {/* Main Card */}
        <Card className="p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-semibold text-foreground tracking-tight">
              Генератор паролей
            </h1>
            <p className="text-sm text-muted-foreground">
              Создавайте надежные пароли с гибкими настройками
            </p>
          </div>

          {/* Password Display */}
          <div className="space-y-3">
            <div className="flex gap-2">
              <Input
                data-testid="input-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="font-mono text-lg sm:text-xl h-14 bg-muted/50 border-border"
                placeholder="Ваш пароль..."
              />
              <Button
                data-testid="button-copy"
                size="icon"
                onClick={() => handleCopy(password, 'main')}
                className="h-14 w-14 shrink-0"
              >
                {copiedId === 'main' ? (
                  <Check className="h-5 w-5" data-testid="icon-copied" />
                ) : (
                  <Copy className="h-5 w-5" data-testid="icon-copy" />
                )}
              </Button>
            </div>

            {/* Strength Indicator */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Надежность</span>
                <span className="font-semibold text-foreground" data-testid="text-strength-value">
                  {strength}%
                </span>
              </div>
              <div 
                className="h-2 rounded-full overflow-hidden"
                style={{ background: getStrengthGradient(strength) }}
                data-testid="indicator-strength"
              />
            </div>
          </div>

          {/* Generate Button */}
          <Button
            data-testid="button-generate"
            onClick={handleGenerate}
            className="w-full h-12 text-base"
            size="lg"
          >
            <RefreshCw className="h-5 w-5 mr-2" />
            Сгенерировать пароль
          </Button>

          <Separator />

          {/* Length Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Длина пароля</Label>
              <span className="text-lg font-bold text-foreground" data-testid="text-length">
                {settings.length}
              </span>
            </div>
            <Slider
              data-testid="slider-length"
              value={[settings.length]}
              onValueChange={([value]) => 
                setSettings(prev => ({ ...prev, length: value }))
              }
              min={4}
              max={settings.maxLength}
              step={1}
              className="py-4"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>4</span>
              <span>{settings.maxLength}</span>
            </div>
          </div>

          <Separator />

          {/* Character Type Checkboxes */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Типы символов</Label>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  data-testid="checkbox-lowercase"
                  id="lowercase"
                  checked={settings.characterSets.lowercase}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({
                      ...prev,
                      characterSets: { ...prev.characterSets, lowercase: !!checked }
                    }))
                  }
                />
                <Label htmlFor="lowercase" className="text-sm cursor-pointer">
                  Строчные буквы
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  data-testid="checkbox-uppercase"
                  id="uppercase"
                  checked={settings.characterSets.uppercase}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({
                      ...prev,
                      characterSets: { ...prev.characterSets, uppercase: !!checked }
                    }))
                  }
                />
                <Label htmlFor="uppercase" className="text-sm cursor-pointer">
                  Заглавные буквы
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  data-testid="checkbox-numbers"
                  id="numbers"
                  checked={settings.characterSets.numbers}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({
                      ...prev,
                      characterSets: { ...prev.characterSets, numbers: !!checked }
                    }))
                  }
                />
                <Label htmlFor="numbers" className="text-sm cursor-pointer">
                  Цифры
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  data-testid="checkbox-symbols"
                  id="symbols"
                  checked={settings.characterSets.symbols}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({
                      ...prev,
                      characterSets: { ...prev.characterSets, symbols: !!checked }
                    }))
                  }
                />
                <Label htmlFor="symbols" className="text-sm cursor-pointer">
                  Спецсимволы
                </Label>
              </div>
            </div>
          </div>

          <Separator />

          {/* Language Toggle */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Языковой набор</Label>
            <div className="flex gap-2">
              <Button
                data-testid="button-lang-en"
                variant={settings.language === 'en' ? 'default' : 'outline'}
                onClick={() => setSettings(prev => ({ ...prev, language: 'en' }))}
                className="flex-1"
              >
                English
              </Button>
              <Button
                data-testid="button-lang-ru"
                variant={settings.language === 'ru' ? 'default' : 'outline'}
                onClick={() => setSettings(prev => ({ ...prev, language: 'ru' }))}
                className="flex-1"
              >
                Русский
              </Button>
            </div>
          </div>

          <Separator />

          {/* Exclude Similar */}
          <div className="flex items-center space-x-2">
            <Checkbox
              data-testid="checkbox-exclude-similar"
              id="excludeSimilar"
              checked={settings.excludeSimilar}
              onCheckedChange={(checked) =>
                setSettings(prev => ({ ...prev, excludeSimilar: !!checked }))
              }
            />
            <Label htmlFor="excludeSimilar" className="text-sm cursor-pointer">
              Исключить похожие символы (i, l, 1, L, o, 0, O)
            </Label>
          </div>

          {/* Custom Exclusion */}
          <div className="space-y-2">
            <Label htmlFor="customExclude" className="text-sm font-medium">
              Исключить символы
            </Label>
            <Input
              data-testid="input-custom-exclude"
              id="customExclude"
              value={settings.customExclude}
              onChange={(e) => 
                setSettings(prev => ({ ...prev, customExclude: e.target.value }))
              }
              placeholder="Введите символы для исключения..."
              className="font-mono"
            />
          </div>
        </Card>

        {/* History Section */}
        {settings.historyEnabled && (
          <Collapsible open={historyOpen} onOpenChange={setHistoryOpen}>
            <Card className="p-6">
              <CollapsibleTrigger asChild>
                <Button
                  data-testid="button-toggle-history"
                  variant="ghost"
                  className="w-full flex items-center justify-between p-0 h-auto hover:bg-transparent"
                >
                  <h2 className="text-lg font-semibold">
                    История паролей ({history.length})
                  </h2>
                  {historyOpen ? (
                    <ChevronUp className="h-5 w-5" />
                  ) : (
                    <ChevronDown className="h-5 w-5" />
                  )}
                </Button>
              </CollapsibleTrigger>
              
              <CollapsibleContent className="mt-4 space-y-2">
                {history.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    История пуста
                  </p>
                ) : (
                  <>
                    <div className="flex justify-end mb-2">
                      <Button
                        data-testid="button-clear-history"
                        variant="outline"
                        size="sm"
                        onClick={() => setHistory([])}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Очистить историю
                      </Button>
                    </div>
                    {history.map((item, index) => (
                      <div
                        key={item.timestamp}
                        data-testid={`history-item-${index}`}
                        className="flex items-center gap-3 p-3 rounded-md bg-muted/30 hover-elevate"
                      >
                        <span className="flex-1 font-mono text-sm truncate">
                          {item.password}
                        </span>
                        <Badge 
                          variant="secondary" 
                          className="shrink-0"
                          data-testid={`badge-strength-${index}`}
                        >
                          {item.strength}%
                        </Badge>
                        <Button
                          data-testid={`button-copy-history-${index}`}
                          size="icon"
                          variant="ghost"
                          onClick={() => handleCopy(item.password, `history-${item.timestamp}`)}
                          className="h-8 w-8 shrink-0"
                        >
                          {copiedId === `history-${item.timestamp}` ? (
                            <Check className="h-4 w-4" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    ))}
                  </>
                )}
              </CollapsibleContent>
            </Card>
          </Collapsible>
        )}

        {/* Settings Panel */}
        <Collapsible open={settingsOpen} onOpenChange={setSettingsOpen}>
          <Card className="p-6">
            <CollapsibleTrigger asChild>
              <Button
                data-testid="button-toggle-settings"
                variant="ghost"
                className="w-full flex items-center justify-between p-0 h-auto hover:bg-transparent"
              >
                <div className="flex items-center gap-2">
                  <SettingsIcon className="h-5 w-5" />
                  <h2 className="text-lg font-semibold">Дополнительные настройки</h2>
                </div>
                {settingsOpen ? (
                  <ChevronUp className="h-5 w-5" />
                ) : (
                  <ChevronDown className="h-5 w-5" />
                )}
              </Button>
            </CollapsibleTrigger>
            
            <CollapsibleContent className="mt-4 space-y-4">
              {/* Max Length */}
              <div className="space-y-2">
                <Label htmlFor="maxLength" className="text-sm font-medium">
                  Максимальная длина (4-256)
                </Label>
                <Input
                  data-testid="input-max-length"
                  id="maxLength"
                  type="number"
                  min={4}
                  max={256}
                  value={settings.maxLength}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 64;
                    const clamped = Math.min(256, Math.max(4, val));
                    setSettings(prev => ({ 
                      ...prev, 
                      maxLength: clamped,
                      length: Math.min(prev.length, clamped)
                    }));
                  }}
                />
              </div>

              <Separator />

              {/* History Toggle */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  data-testid="checkbox-history-enabled"
                  id="historyEnabled"
                  checked={settings.historyEnabled}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({ ...prev, historyEnabled: !!checked }))
                  }
                />
                <Label htmlFor="historyEnabled" className="text-sm cursor-pointer">
                  Включить историю паролей
                </Label>
              </div>

              {/* History Depth */}
              {settings.historyEnabled && (
                <div className="space-y-2">
                  <Label htmlFor="historyDepth" className="text-sm font-medium">
                    Глубина истории (0-255)
                  </Label>
                  <Input
                    data-testid="input-history-depth"
                    id="historyDepth"
                    type="number"
                    min={0}
                    max={255}
                    value={settings.historyDepth}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 10;
                      const clamped = Math.min(255, Math.max(0, val));
                      setSettings(prev => ({ ...prev, historyDepth: clamped }));
                    }}
                  />
                </div>
              )}
            </CollapsibleContent>
          </Card>
        </Collapsible>
      </div>
    </div>
  );
}
