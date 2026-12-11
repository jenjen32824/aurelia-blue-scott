import React, { useEffect, useState } from 'react';
import { ListTodo, Plus, Trash2, X } from 'lucide-react';
import {
  BUILT_IN_LIST_DEFS,
  ensureBuiltInLists,
  makeCustomListId,
} from '../lib/listUtils';
import { soundEngine } from '../lib/soundEngine';
import type { HorizonListItem, HorizonUserList } from '../types/horizon';
import { SectorListWidget } from './SectorListWidget';

interface MyListsModalProps {
  open: boolean;
  lists: HorizonUserList[];
  sanctumMode: boolean;
  onClose: () => void;
  onUpdateList: (
    updatedList: HorizonUserList,
    telemetryCheckInfo?: { completedItem: HorizonListItem }
  ) => void;
  onReplaceAllLists: (nextLists: HorizonUserList[]) => void;
}

export const MyListsModal: React.FC<MyListsModalProps> = ({
  open,
  lists,
  sanctumMode,
  onClose,
  onUpdateList,
  onReplaceAllLists,
}) => {
  const normalizedLists = ensureBuiltInLists(lists);
  const [selectedListId, setSelectedListId] = useState<string>(
    normalizedLists[0]?.id ?? 'command_todo'
  );
  const [creatingNew, setCreatingNew] = useState(false);
  const [newListName, setNewListName] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const activeList =
    normalizedLists.find((l) => l.id === selectedListId) ?? normalizedLists[0];
  const builtInDef = BUILT_IN_LIST_DEFS.find((d) => d.id === activeList?.id);

  const handleCreateCustomList = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = newListName.trim().slice(0, 100);
    if (!cleanTitle) return;
    soundEngine.playUiClick();

    const created: HorizonUserList = {
      id: makeCustomListId(cleanTitle),
      title: cleanTitle,
      sectorId: 'custom',
      isBuiltIn: false,
      items: [],
      updatedAt: Date.now(),
    };
    const next = [...normalizedLists, created].slice(0, 40);
    onReplaceAllLists(next);
    setSelectedListId(created.id);
    setNewListName('');
    setCreatingNew(false);
  };

  const handleDeleteCustomList = (listId: string) => {
    soundEngine.playUiClick();
    const next = normalizedLists.filter((l) => l.id !== listId || l.isBuiltIn);
    onReplaceAllLists(next);
    if (selectedListId === listId) {
      setSelectedListId(next[0]?.id ?? 'command_todo');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Explorer Scott My Lists Manager"
      onClick={onClose}
    >
      <div
        className={`${
          sanctumMode ? 'hud-panel-sanctum' : 'hud-panel'
        } w-full max-w-4xl rounded-2xl p-5 sm:p-6 max-h-[90vh] flex flex-col`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <ListTodo className="h-5 w-5 text-cyan-300" />
            <div>
              <h2 className="font-display text-lg font-bold tracking-wider text-slate-50 uppercase">
                My Lists · Explorer Command Planner
              </h2>
              <p className="text-xs text-slate-400">
                Two-way synced with Sector views and Blue Voice Intercom
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                setCreatingNew((prev) => !prev);
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30 whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Custom List</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close My Lists"
              className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Inline New Custom List Form */}
        {creatingNew && (
          <form
            onSubmit={handleCreateCustomList}
            className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-950/20 p-3"
          >
            <input
              type="text"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              placeholder='Custom list name (e.g., "Weekend Trip", "Birthday Ideas", "Target Run")...'
              autoFocus
              className="min-h-[40px] flex-1 min-w-[220px] rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={!newListName.trim()}
              className="min-h-[40px] rounded-lg border border-cyan-400/60 bg-cyan-500/25 px-4 font-mono text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/35 disabled:opacity-40"
            >
              Create List
            </button>
            <button
              type="button"
              onClick={() => {
                setCreatingNew(false);
                setNewListName('');
              }}
              className="min-h-[40px] rounded-lg border border-slate-700 px-3 font-mono text-xs text-slate-300 hover:text-white"
            >
              Cancel
            </button>
          </form>
        )}

        {/* List Switcher + Active List Body */}
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12 flex-1 overflow-y-auto pr-1">
          {/* Left List Selector */}
          <div className="md:col-span-4 space-y-2">
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400 px-1">
              Sector &amp; Custom Lists ({normalizedLists.length})
            </p>
            <div className="space-y-1.5">
              {normalizedLists.map((list) => {
                const activeCount = list.items.filter((i) => !i.completed).length;
                const isSelected = activeList?.id === list.id;
                return (
                  <div
                    key={list.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 transition-colors ${
                      isSelected
                        ? 'border-cyan-400/70 bg-cyan-500/15 text-cyan-100'
                        : 'border-slate-800 bg-slate-900/75 text-slate-300 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setSelectedListId(list.id);
                      }}
                      className="flex flex-1 items-center justify-between gap-2 text-left min-w-0"
                    >
                      <div className="min-w-0">
                        <span className="block text-xs font-semibold truncate">{list.title}</span>
                        {list.id === 'homework_list' && (
                          <span className="block font-mono text-[9px] text-sky-300/80 truncate">
                            Crystal Reef · Bridge · Liminal
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[11px] tabular-nums text-cyan-300 shrink-0">
                        {activeCount}
                      </span>
                    </button>
                    {!list.isBuiltIn && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomList(list.id)}
                        aria-label={`Delete ${list.title}`}
                        title="Delete custom list"
                        className="rounded p-1 text-slate-500 hover:text-red-300 shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Active List Editor */}
          <div className="md:col-span-8">
            {activeList && (
              <SectorListWidget
                list={activeList}
                subtitle={
                  builtInDef?.subtitle ??
                  'Custom Explorer List · Check off tasks for a +0.3% Commander Initiative telemetry boost'
                }
                placeholder={builtInDef?.placeholder ?? 'Type an item and press Enter...'}
                onChangeList={onUpdateList}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
