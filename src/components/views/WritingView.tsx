import { useState } from 'react';
import { Trash2, Save, CheckCircle2, ArrowRight } from 'lucide-react';
import { WRITING_PROMPTS } from '../../data/writingSpeakingData';
import type { GrammarCheckResult, LinguaDatabase, NavRoute, WritingDraft } from '../../types/lingua';
import { checkEnglishText } from '../../utils/grammarChecker';
import { ConfirmDialog, EmptyState, PageHeader, inputClass, primaryBtnClass, secondaryBtnClass } from '../ui/Primitives';

export function WritingView({
  db,
  onUpdateDb,
  onLogSession,
  onNavigate,
}: {
  db: LinguaDatabase;
  onUpdateDb: (updater: (prev: LinguaDatabase) => LinguaDatabase) => void;
  onLogSession: (title: string, items: number, durationSec: number, score?: number) => void;
  onNavigate: (route: NavRoute, targetId?: string) => void;
}) {
  const [selectedPromptId, setSelectedPromptId] = useState<string>(WRITING_PROMPTS[0].id);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [title, setTitle] = useState(WRITING_PROMPTS[0].title);
  const [content, setContent] = useState(WRITING_PROMPTS[0].starter ?? '');
  const [checkResult, setCheckResult] = useState<GrammarCheckResult | null>(null);
  const [deleteDraftId, setDeleteDraftId] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  const activePrompt = WRITING_PROMPTS.find((p) => p.id === selectedPromptId) ?? WRITING_PROMPTS[0];

  const loadPrompt = (promptId: string) => {
    const p = WRITING_PROMPTS.find((x) => x.id === promptId);
    if (!p) return;
    setSelectedPromptId(p.id);
    setDraftId(null);
    setTitle(p.title);
    setContent(p.starter ?? '');
    setCheckResult(null);
  };

  const handleCheck = () => {
    const result = checkEnglishText(content);
    setCheckResult(result);
    onLogSession(`Writing check: ${title || 'Free writing'}`, 1, 30);
  };

  const handleSaveDraft = () => {
    if (!content.trim()) return;
    const result = checkEnglishText(content);
    const now = Date.now();
    onUpdateDb((prev) => {
      if (draftId) {
        return {
          ...prev,
          writingDrafts: prev.writingDrafts.map((d) =>
            d.id === draftId
              ? { ...d, title: title.trim() || 'Untitled draft', content, updatedAt: now, issueCount: result.issues.length }
              : d
          ),
        };
      }
      const next: WritingDraft = {
        id: `dr-${now}`,
        promptId: activePrompt.id,
        title: title.trim() || 'Untitled draft',
        mode: activePrompt.mode,
        content,
        createdAt: now,
        updatedAt: now,
        issueCount: result.issues.length,
      };
      setDraftId(next.id);
      return { ...prev, writingDrafts: [next, ...prev.writingDrafts] };
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1800);
  };

  const loadDraft = (d: WritingDraft) => {
    setDraftId(d.id);
    setTitle(d.title);
    setContent(d.content);
    setCheckResult(checkEnglishText(d.content));
  };

  const confirmDelete = () => {
    if (!deleteDraftId) return;
    onUpdateDb((prev) => ({
      ...prev,
      writingDrafts: prev.writingDrafts.filter((d) => d.id !== deleteDraftId),
    }));
    if (draftId === deleteDraftId) {
      setDraftId(null);
      setContent('');
    }
    setDeleteDraftId(null);
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Writing Desk"
        subtitle="Practice sentences and paragraphs offline with a transparent rule-based checker."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Prompt selector */}
        <div className="lg:col-span-4 space-y-2">
          <p className="text-xs text-[#87949C] px-1 pb-1">8 writing activities</p>
          {WRITING_PROMPTS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => loadPrompt(p.id)}
              className={`w-full min-h-[54px] text-left rounded-xl px-4 py-3 transition-colors cursor-pointer ${
                selectedPromptId === p.id && !draftId
                  ? 'bg-[#1D2C37] border border-[#20D6C2]/60 text-[#F5F8FA]'
                  : 'bg-[#17242D] border border-transparent text-[#C4CDD3] hover:bg-[#1D2C37]'
              }`}
            >
              <p className="text-sm font-medium">{p.mode}</p>
              <p className="text-xs text-[#87949C] mt-0.5">{p.title}</p>
            </button>
          ))}
        </div>

        {/* Workspace */}
        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-xs text-[#20D6C2]">
                {activePrompt.mode} · {activePrompt.difficulty}
              </p>
              <p className="text-sm text-[#C4CDD3]">{activePrompt.instruction}</p>
            </div>

            {activePrompt.parts && (
              <div className="flex flex-wrap gap-2">
                {activePrompt.parts.map((part) => (
                  <button
                    key={part}
                    type="button"
                    onClick={() => setContent((c) => (c.trim() ? `${c.trim()} ${part}` : part))}
                    className="min-h-[36px] rounded-lg bg-[#101820] border border-[#F5F8FA]/12 px-3 text-xs text-[#F5F8FA] hover:border-[#20D6C2] cursor-pointer"
                  >
                    {part}
                  </button>
                ))}
              </div>
            )}

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Draft title..."
              className={inputClass}
            />

            <textarea
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your English text here..."
              className={`${inputClass} resize-y min-h-[130px] leading-relaxed`}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#87949C] tabular-nums">{wordCount} word{wordCount === 1 ? '' : 's'}</span>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={handleCheck} disabled={!content.trim()} className={secondaryBtnClass}>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Check rules</span>
                </button>
                <button type="button" onClick={handleSaveDraft} disabled={!content.trim()} className={primaryBtnClass}>
                  <Save className="h-4 w-4" />
                  <span>{savedToast ? 'Saved!' : draftId ? 'Update draft' : 'Save draft'}</span>
                </button>
              </div>
            </div>

            <p className="text-[11px] text-[#87949C]">
              Rule-based checker only: checks do/does, subject-verb agreement, missing auxiliaries, basic Present Simple, word order, articles, and punctuation. It does not claim to analyze every possible free-text structure.
            </p>
          </div>

          {/* Rule-based checker results */}
          {checkResult && (
            <div className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-[#F5F8FA]">
                  {checkResult.issues.length === 0
                    ? 'No supported rule errors found'
                    : `${checkResult.issues.length} suggestion${checkResult.issues.length === 1 ? '' : 's'} found`}
                </h2>
                {checkResult.corrected && checkResult.corrected !== checkResult.original && (
                  <button
                    type="button"
                    onClick={() => setContent(checkResult.corrected)}
                    className="text-xs font-medium text-[#20D6C2] hover:underline cursor-pointer"
                  >
                    Apply suggested text
                  </button>
                )}
              </div>

              {checkResult.corrected !== checkResult.original && (
                <div className="rounded-xl bg-[#101820] p-4 space-y-2 text-sm">
                  <p className="text-xs text-[#87949C]">Suggested correction</p>
                  <p className="text-[#45C996]">{checkResult.corrected}</p>
                </div>
              )}

              {checkResult.issues.length > 0 && (
                <ul className="divide-y divide-[#F5F8FA]/8">
                  {checkResult.issues.map((issue, idx) => (
                    <li key={`${issue.ruleId}-${idx}`} className="py-3 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[#E5B45C]">{issue.category}</span>
                        <button
                          type="button"
                          onClick={() => onNavigate('grammar', issue.relatedGrammarTopicId)}
                          className="inline-flex items-center gap-1 text-[#20D6C2] hover:underline cursor-pointer"
                        >
                          <span>Practice rule</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="text-xs text-[#C4CDD3]">
                        <span className="text-[#E86A6A] line-through">{issue.originalSnippet}</span>
                        <span className="mx-2 text-[#87949C]">→</span>
                        <span className="text-[#45C996]">{issue.suggestion}</span>
                      </p>
                      <p className="text-xs text-[#87949C]">{issue.explanation}</p>
                    </li>
                  ))}
                </ul>
              )}

              {activePrompt.suggestedAnswer && (
                <div className="pt-3 border-t border-[#F5F8FA]/10 text-xs space-y-1">
                  <p className="text-[#87949C]">Model example</p>
                  <p className="text-[#C4CDD3] italic">{activePrompt.suggestedAnswer}</p>
                </div>
              )}
            </div>
          )}

          {/* Saved drafts */}
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-[#F5F8FA]">Saved drafts ({db.writingDrafts.length})</h2>
            {db.writingDrafts.length === 0 ? (
              <EmptyState
                title="No saved drafts yet"
                description="Save your sentences and paragraphs to revisit, edit, and check them anytime offline."
              />
            ) : (
              <div className="rounded-2xl bg-[#17242D] divide-y divide-[#F5F8FA]/8">
                {db.writingDrafts.map((d) => (
                  <div key={d.id} className="p-4 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => loadDraft(d)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <p className="text-sm font-medium text-[#F5F8FA] truncate">{d.title}</p>
                      <p className="text-xs text-[#87949C] truncate">
                        {d.mode} · {d.issueCount} rule note{d.issueCount === 1 ? '' : 's'} · {new Date(d.updatedAt).toLocaleDateString()}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteDraftId(d.id)}
                      aria-label={`Delete draft ${d.title}`}
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[#87949C] hover:text-[#E86A6A] hover:bg-[#101820] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteDraftId)}
        title="Delete writing draft"
        message="Remove this saved draft permanently from local device storage?"
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteDraftId(null)}
      />
    </div>
  );
}
