import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Calendar,
  Check,
  CheckSquare,
  Edit3,
  Mic,
  MicOff,
  Plus,
  Scissors,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import {
  canSplitText,
  makeListItemId,
  parseVoiceListItems,
} from '../lib/listUtils';
import { soundEngine } from '../lib/soundEngine';
import type { HorizonListItem, HorizonUserList } from '../types/horizon';

interface SpeechRecLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [0]: { transcript: string };
    };
  };
}

interface SectorListWidgetProps {
  list: HorizonUserList;
  subtitle?: string;
  placeholder?: string;
  accentColor?: string;
  onChangeList: (
    updatedList: HorizonUserList,
    telemetryCheckInfo?: { completedItem: HorizonListItem }
  ) => void;
}

export const SectorListWidget: React.FC<SectorListWidgetProps> = ({
  list,
  subtitle,
  placeholder = 'Type an item and press Enter...',
  accentColor = '#38BDF8',
  onChangeList,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [subjectTag, setSubjectTag] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [listening, setListening] = useState(false);
  const [voicePreview, setVoicePreview] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const isHomeworkList = list.id === 'homework_list';

  const recognitionRef = useRef<SpeechRecLike | null>(null);
  const finalTranscriptRef = useRef('');
  const interimTranscriptRef = useRef('');
  const cancelledRef = useRef(false);
  const listRef = useRef(list);
  const subjectTagRef = useRef(subjectTag);
  const dueDateRef = useRef(dueDate);
  useEffect(() => {
    listRef.current = list;
  }, [list]);
  useEffect(() => {
    subjectTagRef.current = subjectTag;
  }, [subjectTag]);
  useEffect(() => {
    dueDateRef.current = dueDate;
  }, [dueDate]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup stop errors
      }
    };
  }, []);

  const addTextsToList = (rawTexts: string[]) => {
    const cleaned = rawTexts.map((t) => t.trim().slice(0, 180)).filter(Boolean);
    if (cleaned.length === 0) return;

    const current = listRef.current;
    const now = Date.now();
    const cleanSubject = subjectTagRef.current.trim().slice(0, 40);
    const cleanDue = dueDateRef.current.trim().slice(0, 30);
    const newItems: HorizonListItem[] = cleaned.map((text) => ({
      id: makeListItemId(),
      text,
      completed: false,
      createdAt: now,
      ...(cleanSubject ? { subjectTag: cleanSubject } : {}),
      ...(cleanDue ? { dueDate: cleanDue } : {}),
    }));

    onChangeList({
      ...current,
      items: [...current.items, ...newItems].slice(0, 150),
      updatedAt: now,
    });
    if (cleanSubject) setSubjectTag('');
    if (cleanDue) setDueDate('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    soundEngine.playUiClick();
    const trimmed = inputValue.trim();
    const formatted = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    addTextsToList([formatted]);
    setInputValue('');
  };

  const startVoiceAdd = () => {
    setVoiceError(null);
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike;
      webkitSpeechRecognition?: new () => SpeechRecLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceError('Microphone dictation is unavailable in this browser. Type items above instead.');
      return;
    }

    soundEngine.playUiClick();
    finalTranscriptRef.current = '';
    interimTranscriptRef.current = '';
    cancelledRef.current = false;
    setVoicePreview('');

    const rec = new SpeechRec();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';

    rec.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0]?.transcript ?? '';
        if (event.results[i].isFinal) {
          finalTranscriptRef.current = `${finalTranscriptRef.current} ${piece}`.trim();
        } else {
          interim += piece;
        }
      }
      interimTranscriptRef.current = interim.trim();
      setVoicePreview(`${finalTranscriptRef.current} ${interimTranscriptRef.current}`.trim());
    };

    rec.onerror = (ev) => {
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
        setVoiceError('Microphone access blocked. Enable mic permission or type items manually.');
        setListening(false);
      }
    };

    rec.onend = () => {
      setListening(false);
      if (cancelledRef.current) {
        setVoicePreview('');
        return;
      }
      const spoken = `${finalTranscriptRef.current} ${interimTranscriptRef.current}`.trim();
      setVoicePreview('');
      if (spoken) {
        const items = parseVoiceListItems(spoken);
        if (items.length > 0) {
          soundEngine.playUiClick();
          addTextsToList(items);
        }
      }
    };

    recognitionRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
      setVoiceError('Could not start voice dictation. Please type items manually.');
    }
  };

  const stopAndCommitVoice = () => {
    soundEngine.playUiClick();
    cancelledRef.current = false;
    try {
      recognitionRef.current?.stop();
    } catch {
      const spoken = `${finalTranscriptRef.current} ${interimTranscriptRef.current}`.trim();
      setListening(false);
      setVoicePreview('');
      if (spoken) {
        addTextsToList(parseVoiceListItems(spoken));
      }
    }
  };

  const cancelVoice = () => {
    soundEngine.playUiClick();
    cancelledRef.current = true;
    finalTranscriptRef.current = '';
    interimTranscriptRef.current = '';
    setVoicePreview('');
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore
    }
    setListening(false);
  };

  const handleToggleItem = (itemId: string) => {
    soundEngine.playUiClick();
    const now = Date.now();
    let newlyCompletedItem: HorizonListItem | undefined;

    const nextItems = list.items.map((item) => {
      if (item.id !== itemId) return item;
      const nextCompleted = !item.completed;
      const shouldReward = nextCompleted && !item.rewardedTelemetry;
      const updated: HorizonListItem = {
        ...item,
        completed: nextCompleted,
        completedAt: nextCompleted ? now : undefined,
        rewardedTelemetry: item.rewardedTelemetry || nextCompleted,
      };
      if (shouldReward) {
        newlyCompletedItem = updated;
      }
      return updated;
    });

    onChangeList(
      {
        ...list,
        items: nextItems,
        updatedAt: now,
      },
      newlyCompletedItem ? { completedItem: newlyCompletedItem } : undefined
    );
  };

  const handleMoveItem = (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= list.items.length) return;
    soundEngine.playUiClick();
    const next = [...list.items];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    onChangeList({
      ...list,
      items: next,
      updatedAt: Date.now(),
    });
  };

  const handleDeleteItem = (itemId: string) => {
    soundEngine.playUiClick();
    onChangeList({
      ...list,
      items: list.items.filter((it) => it.id !== itemId),
      updatedAt: Date.now(),
    });
  };

  const handleSplitItem = (item: HorizonListItem) => {
    const splitParts = parseVoiceListItems(item.text);
    if (splitParts.length <= 1) return;
    soundEngine.playUiClick();
    const now = Date.now();
    const idx = list.items.findIndex((i) => i.id === item.id);
    if (idx === -1) return;
    const replacement: HorizonListItem[] = splitParts.map((text, offset) => ({
      id: offset === 0 ? item.id : makeListItemId(),
      text,
      completed: item.completed,
      createdAt: now + offset,
      completedAt: item.completedAt,
      rewardedTelemetry: item.rewardedTelemetry,
    }));
    const nextItems = [...list.items];
    nextItems.splice(idx, 1, ...replacement);
    onChangeList({
      ...list,
      items: nextItems.slice(0, 150),
      updatedAt: now,
    });
  };

  const saveEdit = (itemId: string) => {
    const trimmed = editDraft.trim().slice(0, 180);
    setEditingId(null);
    if (!trimmed) return;
    soundEngine.playUiClick();
    onChangeList({
      ...list,
      items: list.items.map((it) => (it.id === itemId ? { ...it, text: trimmed } : it)),
      updatedAt: Date.now(),
    });
  };

  const clearCompleted = () => {
    soundEngine.playUiClick();
    onChangeList({
      ...list,
      items: list.items.filter((it) => !it.completed),
      updatedAt: Date.now(),
    });
  };

  const activeCount = list.items.filter((i) => !i.completed).length;
  const completedCount = list.items.length - activeCount;

  return (
    <div className="rounded-xl border border-slate-700/80 bg-slate-950/75 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-100">
            {list.title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-300 tabular-nums">
          <span style={{ color: accentColor }} className="font-bold">
            {activeCount} active
          </span>
          {completedCount > 0 && (
            <>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-emerald-300">{completedCount} done</span>
            </>
          )}
        </div>
      </div>

      {/* Dual Input: Text Input + Stutter-Safe Voice Add */}
      <form onSubmit={handleFormSubmit} className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={placeholder}
          className="min-h-[42px] flex-1 min-w-[200px] rounded-lg border border-slate-700 bg-slate-900 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400"
        />
        <button
          type="submit"
          disabled={!inputValue.trim()}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-cyan-100 transition-colors hover:bg-cyan-500/30 disabled:opacity-40 whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </button>

        {!listening ? (
          <button
            type="button"
            onClick={startVoiceAdd}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-emerald-400/55 bg-emerald-500/15 px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-emerald-100 transition-colors hover:bg-emerald-500/25 whitespace-nowrap shrink-0"
          >
            <Mic className="h-3.5 w-3.5 text-emerald-300" />
            <span>Voice Add</span>
          </button>
        ) : (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={stopAndCommitVoice}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-amber-400/75 bg-amber-500/25 px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-amber-100 animate-pulse whitespace-nowrap shrink-0"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Add Dictated</span>
            </button>
            <button
              type="button"
              onClick={cancelVoice}
              aria-label="Cancel voice dictation"
              className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:border-red-400/60 hover:text-red-200"
            >
              <MicOff className="h-4 w-4" />
            </button>
          </div>
        )}
      </form>

      {isHomeworkList && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/65 px-3 py-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-sky-300 shrink-0" />
            <input
              type="text"
              value={subjectTag}
              onChange={(e) => setSubjectTag(e.target.value)}
              placeholder="Subject tag (optional)"
              aria-label="Optional homework subject tag"
              maxLength={40}
              className="h-8 w-40 rounded border border-slate-700 bg-slate-950 px-2 font-mono text-[11px] text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400"
            />
            {(['FLVS Spanish', 'ACT/CLT Prep', 'Math', 'English', 'Science'] as const).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setSubjectTag((prev) => (prev === preset ? '' : preset));
                }}
                className={`h-7 rounded border px-2 font-mono text-[10px] font-semibold transition-colors ${
                  subjectTag === preset
                    ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                    : 'border-slate-700 bg-slate-950 text-slate-400 hover:text-slate-200'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 ml-auto">
            <Calendar className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              aria-label="Optional homework due date"
              className="h-8 rounded border border-slate-700 bg-slate-950 px-2 font-mono text-[11px] text-slate-100 outline-none focus:border-cyan-400"
            />
            {dueDate && (
              <button
                type="button"
                onClick={() => setDueDate('')}
                aria-label="Clear due date"
                className="h-7 rounded border border-slate-700 px-1.5 font-mono text-[10px] text-slate-400 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}

      {listening && (
        <div className="rounded-lg border border-amber-400/40 bg-amber-950/25 px-3.5 py-2 font-mono text-xs text-amber-200">
          Listening... Say items separated by &ldquo;and&rdquo; or commas (e.g., &ldquo;apples, protein bars, and toothpaste&rdquo;):{' '}
          <span className="text-slate-100 font-semibold">{voicePreview || '...'}</span>
        </div>
      )}

      {voiceError && (
        <p className="font-mono text-xs text-amber-300">{voiceError}</p>
      )}

      {/* List Items */}
      {list.items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-800 bg-slate-900/40 px-4 py-4 text-center text-xs text-slate-500">
          No items yet. Type above, tap <strong className="text-slate-300">Voice Add</strong>, or ask Blue to add items hands-free.
        </div>
      ) : (
        <ul className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
          {list.items.map((item, idx) => {
            const isEditing = editingId === item.id;
            return (
              <li
                key={item.id}
                className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-colors ${
                  item.completed
                    ? 'border-emerald-900/50 bg-emerald-950/15 text-slate-400'
                    : 'border-slate-800 bg-slate-900/80 text-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => handleToggleItem(item.id)}
                    aria-label={item.completed ? `Uncheck ${item.text}` : `Complete ${item.text}`}
                    className="shrink-0 text-cyan-300 hover:text-cyan-200 focus:outline-none"
                  >
                    {item.completed ? (
                      <CheckSquare className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Square className="h-4 w-4 text-slate-400 hover:text-cyan-300" />
                    )}
                  </button>

                  {isEditing ? (
                    <div className="flex flex-1 items-center gap-1.5">
                      <input
                        type="text"
                        value={editDraft}
                        onChange={(e) => setEditDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            saveEdit(item.id);
                          } else if (e.key === 'Escape') {
                            setEditingId(null);
                          }
                        }}
                        autoFocus
                        className="h-8 flex-1 rounded border border-cyan-400/70 bg-slate-950 px-2 text-sm text-slate-100 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => saveEdit(item.id)}
                        aria-label="Save item"
                        className="rounded border border-emerald-500/60 bg-emerald-500/20 px-2 py-1 font-mono text-[11px] font-bold text-emerald-200"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="Cancel edit"
                        className="rounded border border-slate-700 px-1.5 py-1 text-slate-400 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span
                        className={`text-sm break-words ${
                          item.completed ? 'line-through text-slate-500' : 'text-slate-100'
                        }`}
                      >
                        {item.text}
                      </span>
                      {item.subjectTag && (
                        <span className="rounded border border-sky-500/40 bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-200">
                          {item.subjectTag}
                        </span>
                      )}
                      {item.dueDate && (
                        <span className="rounded border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-200">
                          Due {item.dueDate}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {!isEditing && (
                  <div className="flex items-center gap-1 shrink-0">
                    {canSplitText(item.text) && (
                      <button
                        type="button"
                        onClick={() => handleSplitItem(item)}
                        title="Split into separate items"
                        className="inline-flex items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-1.5 py-1 font-mono text-[10px] font-semibold text-cyan-200 hover:bg-cyan-500/20"
                      >
                        <Scissors className="h-3 w-3" />
                        <span>Split</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setEditingId(item.id);
                        setEditDraft(item.text);
                      }}
                      aria-label={`Edit ${item.text}`}
                      title="Edit item"
                      className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleMoveItem(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move item up"
                      className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 disabled:opacity-25"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleMoveItem(idx, 1)}
                      disabled={idx === list.items.length - 1}
                      aria-label="Move item down"
                      className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 disabled:opacity-25"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item.id)}
                      aria-label={`Delete ${item.text}`}
                      className="rounded p-1.5 text-slate-400 hover:bg-red-950/50 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {completedCount > 0 && (
        <div className="flex justify-end pt-1 border-t border-slate-800/80">
          <button
            type="button"
            onClick={clearCompleted}
            className="font-mono text-[11px] font-semibold text-slate-400 hover:text-cyan-200 transition-colors"
          >
            Clear Completed ({completedCount})
          </button>
        </div>
      )}
    </div>
  );
};
